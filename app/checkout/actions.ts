"use server";
import { db } from "@/lib/db";
import { shippingFor } from "@/lib/format";
import { appUrl, getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validation";

export type CheckoutResult = { url: string } | { error: string; fieldErrors?: Record<string, string> };

/**
 * Server Action. The browser only sends product ids + quantities + address. Prices, stock and
 * shipping are all re-read from PostgreSQL here, so a tampered cart can't change what is charged.
 */
export async function startCheckout(input: unknown): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      if (issue.path[0] === "shipping" && typeof issue.path[1] === "string" && !fieldErrors[issue.path[1]]) fieldErrors[issue.path[1]] = issue.message;
    }
    return { error: parsed.error.issues[0]?.message ?? "Please check your details.", fieldErrors };
  }
  const { items, shipping } = parsed.data;

  const products = await db.product.findMany({ where: { id: { in: items.map((i) => i.id) } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [];
  for (const it of items) {
    const p = byId.get(it.id);
    if (!p) return { error: "An item in your cart is no longer available. Please review your cart." };
    if (p.stock < it.qty) return { error: p.stock === 0 ? `${p.name} is out of stock.` : `Only ${p.stock} of ${p.name} left in stock.` };
    lines.push({ p, qty: it.qty, unit: p.salePrice ?? p.price });
  }
  const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const shippingFee = shippingFor(subtotal);
  const total = subtotal + shippingFee;

  const order = await db.order.create({
    data: {
      ...shipping, country: "India", subtotal, shipping: shippingFee, total,
      items: { create: lines.map((l) => ({ productId: l.p.id, name: l.p.name, unitPrice: l.unit, qty: l.qty })) },
    },
  });

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      customer_email: shipping.email,
      client_reference_id: order.id,
      metadata: { orderId: order.id },
      line_items: lines.map((l) => ({
        quantity: l.qty,
        price_data: { currency: "inr", unit_amount: l.unit * 100, product_data: { name: l.p.name, description: l.p.category } }, // Stripe amounts are in paise
      })),
      shipping_options: [{
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: shippingFee * 100, currency: "inr" },
          display_name: shippingFee === 0 ? "Free delivery" : "Standard delivery",
          delivery_estimate: { minimum: { unit: "business_day", value: 3 }, maximum: { unit: "business_day", value: 6 } },
        },
      }],
      // Customer name + address on the payment (required by Stripe for accounts in India).
      payment_intent_data: {
        description: `NStore order ${order.id}`,
        shipping: { name: shipping.fullName, phone: shipping.phone, address: { line1: shipping.address, city: shipping.city, state: shipping.state, postal_code: shipping.zip, country: "IN" } },
      },
      success_url: `${appUrl()}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl()}/checkout?cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    });
    await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return { url: session.url };
  } catch (err) {
    console.error("Stripe checkout failed", err);
    await db.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
    return { error: "We couldn't start the payment. Please try again in a moment." };
  }
}
