
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { shippingFor } from "@/lib/format";
import { appUrl, getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    // Verify ElevenLabs webhook secret
    const secret = request.headers.get("x-nstore-agent-secret");

    if (
      !process.env.NSTORE_ELEVENLABS_WEBHOOK_SECRET ||
      secret !== process.env.NSTORE_ELEVENLABS_WEBHOOK_SECRET
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Read and validate customer checkout details
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid checkout details.",
          errors: parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
          }))
        },
        { status: 400 }
      );
    }

    const { items, shipping } = parsed.data;

    // Retrieve actual products and prices from database
    const products = await db.product.findMany({
      where: {
        id: {
          in: items.map((item) => item.id)
        }
      }
    });

    const byId = new Map(products.map((product) => [product.id, product]));
    const lines: {
      p: (typeof products)[number];
      qty: number;
      unit: number;
    }[] = [];

    for (const item of items) {
      const product = byId.get(item.id);

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: "A selected product is no longer available."
          },
          { status: 400 }
        );
      }

      if (product.stock < item.qty) {
        return NextResponse.json(
          {
            success: false,
            message:
              product.stock === 0
                ? `${product.name} is out of stock.`
                : `Only ${product.stock} of ${product.name} left in stock.`
          },
          { status: 400 }
        );
      }

      lines.push({
        p: product,
        qty: item.qty,
        unit: product.salePrice ?? product.price
      });
    }

    // Calculate all prices on the server
    const subtotal = lines.reduce(
      (total, line) => total + line.unit * line.qty,
      0
    );

    const shippingFee = shippingFor(subtotal);
    const total = subtotal + shippingFee;

    // Create pending order
    const order = await db.order.create({
      data: {
        ...shipping,
        country: "India",
        subtotal,
        shipping: shippingFee,
        total,
        items: {
          create: lines.map((line) => ({
            productId: line.p.id,
            name: line.p.name,
            unitPrice: line.unit,
            qty: line.qty
          }))
        }
      }
    });

    try {
      // Create secure Stripe payment session
      const session = await getStripe().checkout.sessions.create({
        mode: "payment",
        customer_email: shipping.email,
        client_reference_id: order.id,
        metadata: {
          orderId: order.id
        },
        line_items: lines.map((line) => ({
          quantity: line.qty,
          price_data: {
            currency: "inr",
            unit_amount: line.unit * 100,
            product_data: {
              name: line.p.name,
              description: line.p.category
            }
          }
        })),
        shipping_options: [
          {
            shipping_rate_data: {
              type: "fixed_amount",
              fixed_amount: {
                amount: shippingFee * 100,
                currency: "inr"
              },
              display_name:
                shippingFee === 0
                  ? "Free delivery"
                  : "Standard delivery",
              delivery_estimate: {
                minimum: {
                  unit: "business_day",
                  value: 3
                },
                maximum: {
                  unit: "business_day",
                  value: 6
                }
              }
            }
          }
        ],
        payment_intent_data: {
          description: `NStore order ${order.id}`,
          shipping: {
            name: shipping.fullName,
            phone: shipping.phone,
            address: {
              line1: shipping.address,
              city: shipping.city,
              state: shipping.state,
              postal_code: shipping.zip,
              country: "IN"
            }
          }
        },
        success_url: `${appUrl()}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl()}/checkout?cancelled=1`,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60
      });

      await db.order.update({
        where: {
          id: order.id
        },
        data: {
          stripeSessionId: session.id
        }
      });

      if (!session.url) {
        throw new Error("Stripe returned no checkout URL");
      }

      return NextResponse.json({
        success: true,
        message: "Checkout created successfully.",
        orderId: order.id,
        subtotal,
        shipping: shippingFee,
        total,
        currency: "INR",
        checkoutUrl: session.url
      });

    } catch (error) {
      console.error("Stripe checkout failed:", error);

      await db.order.update({
        where: {
          id: order.id
        },
        data: {
          status: "CANCELLED"
        }
      });

      return NextResponse.json(
        {
          success: false,
          message: "Unable to start Stripe payment. Please try again."
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("NStore AI checkout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process checkout."
      },
      { status: 500 }
    );
  }
}
