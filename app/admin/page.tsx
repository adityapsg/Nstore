import type { Metadata } from "next";
import { db } from "@/lib/db";
import { dateFmt, money } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

// Protected by middleware.ts (HTTP basic auth).
export default async function AdminPage() {
  const [paid, byStatus, orders, lowStock, messages] = await Promise.all([
    db.order.aggregate({ where: { status: "PAID" }, _sum: { total: true }, _count: true }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { items: true } }),
    db.product.findMany({ where: { stock: { lt: 15 } }, orderBy: { stock: "asc" } }),
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const count = (s: string) => byStatus.find((x) => x.status === s)?._count ?? 0;
  return (
    <div className="wrap section">
      <h1>Admin</h1>
      <div className="stats">
        <div><span className="muted">Revenue (paid)</span><b>{money(paid._sum.total ?? 0)}</b></div>
        <div><span className="muted">Paid orders</span><b>{paid._count}</b></div>
        <div><span className="muted">Awaiting payment</span><b>{count("PENDING")}</b></div>
        <div><span className="muted">Cancelled</span><b>{count("CANCELLED")}</b></div>
      </div>

      <h2>Recent orders</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Placed</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={5} className="muted">No orders yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{dateFmt(o.createdAt)}</td>
                <td>{o.fullName}<br /><span className="muted small">{o.email}</span></td>
                <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                <td>{money(o.total)}</td>
                <td><span className={`pill ${o.status.toLowerCase()}`}>{o.status.toLowerCase()}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Low stock</h2>
      <ul className="mini">{lowStock.length === 0 ? <li className="muted">Everything is well stocked.</li> : lowStock.map((p) => <li key={p.id}><span>{p.name}</span><b>{p.stock} left</b></li>)}</ul>

      <h2>Latest messages</h2>
      <ul className="review-list">{messages.length === 0 ? <li className="muted">No messages.</li> : messages.map((m) => <li key={m.id}><p>{m.message}</p><span className="muted small">{m.name} ({m.email}) on {dateFmt(m.createdAt)}</span></li>)}</ul>
    </div>
  );
}
