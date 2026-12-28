"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ProductImage from "./ProductImage";
import { MAX_COMPARE, MIN_COMPARE, useCompare } from "./CompareContext";

// Pages where the tray would be redundant or get in the way of paying.
const HIDDEN_ON = ["/compare", "/cart", "/checkout"];

export default function CompareBar() {
  const { items, ready, remove, clear } = useCompare();
  const path = usePathname();

  if (!ready || items.length === 0 || HIDDEN_ON.includes(path)) return null;

  return (
    <>
      {/* Keeps the end of the footer reachable above the floating tray. */}
      <div className="compare-space" aria-hidden />
      <aside className="compare-bar" aria-label={`Compare list, ${items.length} of ${MAX_COMPARE} selected`}>
        <ul className="compare-slots">
          {items.map((p) => (
            <li key={p.id} className="compare-slot" title={p.name}>
              <ProductImage p={p} sizes="48px" />
              <button type="button" onClick={() => remove(p.id)} aria-label={`Remove ${p.name} from compare`}>✕</button>
            </li>
          ))}
          {Array.from({ length: MAX_COMPARE - items.length }, (_, i) => (
            <li key={i} className="compare-slot empty-slot" aria-hidden>+</li>
          ))}
        </ul>
        <div className="compare-actions">
          {items.length >= MIN_COMPARE ? (
            <Link href="/compare" className="btn">Compare ({items.length})</Link>
          ) : (
            <button type="button" className="btn" disabled>Add 1 more</button>
          )}
          <button type="button" className="link small" onClick={clear}>Clear</button>
        </div>
      </aside>
    </>
  );
}
