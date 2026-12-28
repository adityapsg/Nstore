import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AutoRefresh from "@/components/AutoRefresh";
import ClearCart from "@/components/ClearCart";
import { db } from "@/lib/db";
import { dateFmt, money } from "@/lib/format";
import { markOrderPaid } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const load = (id: string) => db.order.findUnique({ where: { id }, include: { items: true } });

export default async function OrderPage({ params, searchParams }: { params: { id: string }; searchParams: { session_id?: string } }) {
  let order = await load(params.id);
  if (!order) notFound();

  // Coming back from Stripe: confirm with Stripe right now instead of waiting for the webhook.
  if (order.status === "PENDING" && searchParams.session_id && searchParams.session_id === order.stripeSessionId) {
    try {
      const s = await getStripe().checkout.sessions.retrieve(searchParams.session_id);
      if (s.payment_status === "paid") {
        await markOrderPaid(order.id, typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id);
        order = (await load(params.id)) ?? order;
      }
    } catch (e) { console.error("Could not verify Stripe session", e); }
  }

  const paid = order.status === "PAID";
  const pending = order.status === "PENDING";
  return (
    <div className="wrap section narrow">
      {paid && <ClearCart />}
      {pending && searchParams.session_id && <AutoRefresh />}
      <div className={`status ${order.status.toLowerCase()}`}>
        <h1>{paid ? "Thank you, your order is confirmed" : pending ? "Waiting for payment" : "This order was cancelled"}</h1>
        <p>{paid ? `We’ll deliver to ${order.city} in 3–6 business days. A Stripe receipt is on its way to ${order.email}.`
          : pending ? "If you’ve just paid, this page updates by itself in a few seconds."
          : "No payment was taken. You can go back to your cart and try again."}</p>
      </div>

      <div className="summary plain">
        <div className="row"><span>Order ID</span><code>{order.id}</code></div>
        <div className="row"><span>Placed</span><b>{dateFmt(order.createdAt)}</b></div>
        <ul className="mini">{order.items.map((i) => <li key={i.id}><span>{i.name} × {i.qty}</span><b>{money(i.unitPrice * i.qty)}</b></li>)}</ul>
        <div className="row"><span>Subtotal</span><b>{money(order.subtotal)}</b></div>
        <div className="row"><span>Delivery</span><b>{order.shipping === 0 ? "Free" : money(order.shipping)}</b></div>
        <div className="row total"><span>Total</span><b>{money(order.total)}</b></div>
        <h2>Delivering to</h2>
        <p className="address">{order.fullName}<br />{order.address}<br />{order.city}, {order.state} {order.zip}<br />{order.phone}</p>
      </div>
      <div className="actions-row">
        <Link href="/products" className="btn">Continue shopping</Link>
        {order.status === "CANCELLED" && <Link href="/cart" className="btn ghost-dark">Back to cart</Link>}
      </div>
    </div>
  );
}
