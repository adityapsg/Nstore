import Link from "next/link";
import { Suspense } from "react";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductArt";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getDeals, getNewArrivals, getTopRated } from "@/lib/products";
import { FREE_SHIPPING_ABOVE, money, saving } from "@/lib/format";
import type { Kind } from "@/lib/types";

// Server-side rendered on every request so stock and prices are always current.
export const dynamic = "force-dynamic";

const CATEGORIES: { name: string; kind: Kind; color: string; line: string }[] = [
  { name: "Watches", kind: "watch", color: "#8b5cf6", line: "Track runs, sleep and battery for days" },
  { name: "Phones", kind: "phone", color: "#e5b5a3", line: "From everyday to flagship" },
  { name: "Audio", kind: "buds", color: "#ec4899", line: "Earbuds, headphones and speakers" },
];

function GridSkeleton({ n = 4 }: { n?: number }) {
  return <div className="grid" aria-busy="true">{Array.from({ length: n }, (_, i) => <div key={i} className="skeleton card-skel" />)}</div>;
}

// Each of these is an async Server Component that queries PostgreSQL. Wrapped in <Suspense>,
// the page shell streams to the browser immediately and each row fills in when its query finishes.
async function NewArrivals() {
  const items = await getNewArrivals(4);
  return <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
async function TopRated() {
  const items = await getTopRated(4);
  return <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}

export default async function HomePage() {
  const deals = await getDeals(3);
  const slides = deals.map((p) => ({ id: p.id, name: p.name, kind: p.kind, color: p.color, save: saving(p), text: p.description }));
  return (
    <>
      <Hero slides={slides} />

      <div className="ticker" aria-hidden>
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <ul key={k}>
              <li>Free delivery above {money(FREE_SHIPPING_ABOVE)}</li><li>Secure Stripe payments</li><li>Smartwatches</li><li>Phones</li><li>Earbuds and speakers</li><li>Track every order</li><li>Payday special offers</li>
            </ul>
          ))}
        </div>
      </div>

      <section className="wrap section">
        <h2>Shop by category</h2>
        <div className="tiles">
          {CATEGORIES.map((c) => (
            <Link key={c.name} href={`/products?category=${c.name}`} className="tile" style={{ "--tc": c.color } as React.CSSProperties}>
              <div className="tile-art"><ProductArt kind={c.kind} color={c.color} /></div>
              <div className="tile-text"><h3>{c.name}</h3><p className="muted">{c.line}</p></div>
              <span className="tile-go" aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head"><div><h2>New arrivals</h2><p className="sub">Payday special offers, for a limited time.</p></div><Link href="/products" className="link">View all</Link></div>
        <Suspense fallback={<GridSkeleton />}><NewArrivals /></Suspense>
      </section>

      <section className="wrap section">
        <div className="section-head"><div><h2>Top rated</h2><p className="sub">Ranked by rating and number of reviews.</p></div><Link href="/products?sort=rating" className="link">See more</Link></div>
        <Suspense fallback={<GridSkeleton />}><TopRated /></Suspense>
      </section>

      <RecentlyViewed className="wrap section" />

      <section className="wrap section">
        <div className="promo">
          <div>
            <p className="promo-kicker">Limited time</p>
            <h2>Payday special offers</h2>
            <p>Hand-picked watches, phones and audio with real savings, while stock lasts.</p>
          </div>
          <Link href="/products?deals=1" className="btn light">Browse all deals</Link>
        </div>
      </section>

      <section className="wrap section">
        <ul className="perks">
          <li><b>Free delivery</b><span>On orders above {money(FREE_SHIPPING_ABOVE)}</span></li>
          <li><b>Secure payments</b><span>Cards and more through Stripe</span></li>
          <li><b>Track every order</b><span>Look up status with your order ID</span></li>
        </ul>
      </section>
    </>
  );
}
