import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { cancelOrder, markOrderPaid } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

// Stripe calls this after payment. It is the source of truth for "paid" (the success page is only a fast path).
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });

  const body = await req.text(); // raw body is required for signature verification
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const orderId = session.metadata?.orderId;
  if (orderId) {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        if (session.payment_status === "paid") {
          const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
          await markOrderPaid(orderId, pi);
        }
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        await cancelOrder(orderId);
        break;
    }
  }
  return NextResponse.json({ received: true });
}
