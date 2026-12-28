"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import ProductImage from "./ProductImage";
import Stars from "./Stars";
import { useCart } from "./CartContext";
import { MAX_COMPARE, MIN_COMPARE, useCompare } from "./CompareContext";
import { discountPct, finalPrice, money } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function CompareView() {
  const { items, ready, remove, clear } = useCompare();
  const [data, setData] = useState<Product[]>([]);
  const [failedKey, setFailedKey] = useState("");
  const [attempt, setAttempt] = useState(0);
  const key = items.map((i) => i.id).join(",");

  useEffect(() => {
    if (!ready || !key) return;
    let active = true;
    setFailedKey("");

    (async () => {
      try {
        const res = await fetch(`/api/products?ids=${encodeURIComponent(key)}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Request failed");
        const list: Product[] = await res.json();
        if (!active) return;
        setData(list);
        // Drop anything that no longer exists in the shop.
        key.split(",").filter((id) => !list.some((p) => p.id === id)).forEach(remove);
      } catch (error) {
        console.error("Compare loading error:", error);
        if (active) setFailedKey(key);
      }
    })();

    return () => { active = false; };
  }, [key, ready, attempt, remove]);

  // Show products in the order they were picked.
  const products = items
    .map((i) => data.find((p) => p.id === i.id))
    .filter((p): p is Product => !!p);

  if (ready && !key) {
    return (
      <div className="wrap section empty">
        <h1>Nothing to compare yet</h1>
        <p>Choose “Add to compare” on {MIN_COMPARE} or {MAX_COMPARE} products to see them side by side.</p>
        <Link href="/products" className="btn">Browse products</Link>
      </div>
    );
  }

  if (failedKey === key && key) {
    return (
      <div className="wrap section empty">
        <h1>Comparison unavailable</h1>
        <p>We couldn’t load these products. Please try again.</p>
        <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </div>
    );
  }

  // Wait for the first load; later removals reuse the data already fetched.
  if (!ready || products.length < items.length) {
    return <div className="wrap section"><p className="muted">Loading your comparison…</p></div>;
  }

  return <Table products={products} remove={remove} clear={clear} />;
}

function Table({ products, remove, clear }: { products: Product[]; remove: (id: string) => void; clear: () => void }) {
  const enough = products.length >= MIN_COMPARE;
  const prices = products.map(finalPrice);
  const ratings = products.map((p) => p.rating);
  // Only call something "best" when the values actually differ.
  const lowest = new Set(prices).size > 1 ? Math.min(...prices) : null;
  const highest = new Set(ratings).size > 1 ? Math.max(...ratings) : null;
  const category = products[0].category;

  const row = (label: string, cell: (p: Product) => ReactNode) => (
    <tr>
      <th scope="row">{label}</th>
      {products.map((p) => <td key={p.id}>{cell(p)}</td>)}
    </tr>
  );

  return (
    <div className="wrap section">
      <div className="section-head">
        <div>
          <h1>Compare products</h1>
          <p className="sub">
            {enough ? `${products.length} of ${MAX_COMPARE} products selected.` : "Add at least one more product to compare."}
          </p>
        </div>
        <button type="button" className="link" onClick={clear}>Clear all</button>
      </div>

      <div className="table-wrap">
        <table className="compare-table" style={{ "--cols": products.length } as React.CSSProperties}>
          <thead>
            <tr>
              <td />
              {products.map((p) => (
                <th key={p.id} scope="col">
                  <Link href={`/products/${p.id}`} className="compare-thumb" aria-hidden tabIndex={-1}>
                    <ProductImage p={p} sizes="180px" />
                  </Link>
                  <Link href={`/products/${p.id}`} className="compare-name">{p.name}</Link>
                  <button type="button" className="link small" onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`}>Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row("Price", (p) => (
              <>
                <div className="price">
                  <b className={p.salePrice ? "sale" : undefined}>{money(finalPrice(p))}</b>
                  {p.salePrice ? <s>{money(p.price)}</s> : null}
                </div>
                {finalPrice(p) === lowest && <span className="save">Lowest price</span>}
              </>
            ))}
            {row("Discount", (p) => (discountPct(p) > 0 ? `${discountPct(p)}% off` : "No discount"))}
            {row("Rating", (p) => (
              <>
                <Stars rating={p.rating} count={p.reviewCount} />
                {p.rating === highest && <div><span className="save">Top rated</span></div>}
              </>
            ))}
            {row("Availability", (p) => (
              <span className={p.stock === 0 ? "stock out" : p.stock < 15 ? "stock low" : "stock"}>
                {p.stock === 0 ? "Out of stock" : p.stock < 15 ? `Only ${p.stock} left` : "In stock"}
              </span>
            ))}
            {row("Category", (p) => p.category)}
            {row("Features", (p) => (
              <ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            ))}
            {row("About", (p) => p.description)}
            {row("Buy", (p) => <BuyButton p={p} />)}
          </tbody>
        </table>
      </div>

      {products.length < MAX_COMPARE && (
        <Link href={`/products?category=${category}`} className="btn ghost-dark">Add another product</Link>
      )}
    </div>
  );
}

function BuyButton({ p }: { p: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <button
      type="button"
      className="btn compare-buy"
      disabled={p.stock === 0}
      onClick={() => {
        add({ id: p.id, name: p.name, price: finalPrice(p), kind: p.kind, color: p.color });
        setAdded(true);
      }}
    >
      {p.stock === 0 ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
