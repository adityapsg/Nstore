
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // Verify webhook secret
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

    // Read order details
    const { searchParams } = new URL(request.url);

    const orderId = searchParams.get("orderId")?.trim();
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!orderId || !email) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID and checkout email are required."
        },
        { status: 400 }
      );
    }

    // Find order matching both ID and email
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        email: {
          equals: email,
          mode: "insensitive"
        }
      },
      select: {
        id: true,
        status: true,
        email: true,
        fullName: true,
        subtotal: true,
        shipping: true,
        total: true,
        createdAt: true,
        paidAt: true,
        items: {
          select: {
            name: true,
            qty: true,
            unitPrice: true
          }
        }
      }
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found. Please check your order ID and checkout email."
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        status: order.status,
        customerName: order.fullName,
        email: order.email,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        createdAt: order.createdAt,
        paidAt: order.paidAt,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.qty,
          unitPrice: item.unitPrice,
          total: item.unitPrice * item.qty
        }))
      }
    });

  } catch (error) {
    console.error("NStore order lookup error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve order details right now."
      },
      { status: 500 }
    );
  }
}
