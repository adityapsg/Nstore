import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { dateFmt, money } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Track your order" };

export default async function TrackPage({ searchParams }: { searchParams: { id?: string; email?: string } }) {
  const id = searchParams.id?.trim();
  const email = searchParams.email?.trim();
  // Both must match, so knowing an order ID alone doesn't reveal anything.
  const order = id && email ? await db.order.findFirst({ where: { id, email: { equals: email, mode: "insensitive" } }, include: { items: true } }) : null;
  return (
    <div className="wrap section narrow">
      <h1>Track your order</h1>
      <p className="muted">Enter the order ID shown after checkout and the email you used.</p>
      <form className="form" action="/orders">
        <div className="fields">
          <label>Order ID<input name="id" defaultValue={id} required /></label>
          <label>Email<input name="email" type="email" defaultValue={email} required /></label>
        </div>
        <button className="btn">Find order</button>
      </form>
      {id && email && !order && <p className="err" role="alert">We couldn’t find an order with those details. Check the ID and email and try again.</p>}
      {order && (
        <div className="summary plain">
          <div className={`pill ${order.status.toLowerCase()}`}>{order.status === "PAID" ? "Paid, preparing to ship" : order.status === "PENDING" ? "Awaiting payment" : "Cancelled"}</div>
          <div className="row"><span>Placed</span><b>{dateFmt(order.createdAt)}</b></div>
          <ul className="mini">{order.items.map((i) => <li key={i.id}><span>{i.name} × {i.qty}</span><b>{money(i.unitPrice * i.qty)}</b></li>)}</ul>
          <div className="row total"><span>Total</span><b>{money(order.total)}</b></div>
          <Link href={`/order/${order.id}`} className="link">View full order</Link>
        </div>
      )}
    </div>
  );
}
