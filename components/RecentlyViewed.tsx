"use client";

import { useEffect, useState, type CSSProperties } from "react";
import ProductCard from "./ProductCard";
import { RECENT_EVENT, RECENT_KEY, RECENT_SHOWN, clearRecent, getRecentIds } from "@/lib/recentlyViewed";
import type { Product } from "@/lib/types";

interface Props {
  /** Product to leave out, normally the one whose page is open. */
  exclude?: string;
  className?: string;
  style?: CSSProperties;
  /** Class for the heading row, so it can match the headings around it. */
  headClassName?: string;
}

export default function RecentlyViewed({ exclude, className, style, headClassName = "section-head" }: Props) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    let active = true;
    let latest = 0;

    async function load() {
      const call = ++latest;
      try {
        const ids = (await getRecentIds()).filter((id) => id !== exclude).slice(0, RECENT_SHOWN);
        let products: Product[] = [];
        if (ids.length > 0) {
          const res = await fetch(`/api/products?ids=${encodeURIComponent(ids.join(","))}`, { cache: "no-store" });
          if (!res.ok) throw new Error("Request failed");
          const list: Product[] = await res.json();
          // The API returns shop order; put them back in viewing order.
          products = ids.flatMap((id) => list.find((p) => p.id === id) ?? []);
        }
        // Ignore a slow response that a newer one has replaced.
        if (active && call === latest) setItems(products);
      } catch (error) {
        console.error("Unable to load recently viewed:", error);
      }
    }

    // Another tab changed the list.
    const onStorage = (e: StorageEvent) => {
      if (e.key === RECENT_KEY) load();
    };

    load();
    window.addEventListener(RECENT_EVENT, load);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(RECENT_EVENT, load);
      window.removeEventListener("storage", onStorage);
    };
  }, [exclude]);

  const shown = items.filter((p) => p.id !== exclude);
  if (shown.length === 0) return null;

  return (
    <section className={className} style={style} aria-labelledby="recently-viewed">
      <div className={headClassName}>
        <h2 id="recently-viewed">Recently viewed</h2>
        <button type="button" className="link" onClick={clearRecent}>Clear</button>
      </div>
      <div className="grid">
        {shown.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
