import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { SORTS, searchProducts, type Sort } from "@/lib/products";
import { CATEGORIES, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop all products" };

type SP = { q?: string; category?: string; sort?: string; deals?: string; page?: string };

export default function ProductsPage({ searchParams }: { searchParams: SP }) {
  // Filters live in the URL, so every view is shareable, bookmarkable and works without client JS.
  const q = searchParams.q?.trim().slice(0, 60) || undefined;
  const category = CATEGORIES.find((c) => c === searchParams.category) as Category | undefined;
  const sort = (SORTS.find((s) => s.value === searchParams.sort)?.value ?? "featured") as Sort;
  const deals = searchParams.deals === "1";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);

  const href = (over: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged: Record<string, string | undefined> = { q, category, sort: sort === "featured" ? undefined : sort, deals: deals ? "1" : undefined, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <div className="wrap section">
      <h1>{deals ? "Deals" : category ?? "All products"}</h1>
      <form action="/products" className="filter-search" role="search">
        <input type="search" name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" />
        {category && <input type="hidden" name="category" value={category} />}
        {sort !== "featured" && <input type="hidden" name="sort" value={sort} />}
        {deals && <input type="hidden" name="deals" value="1" />}
        <button className="btn">Search</button>
      </form>
      <div className="toolbar">
        <div className="chips" aria-label="Category">
          <Link href={href({ category: undefined })} className={!category ? "chip on" : "chip"} aria-current={!category}>All</Link>
          {CATEGORIES.map((c) => <Link key={c} href={href({ category: c })} className={category === c ? "chip on" : "chip"} aria-current={category === c}>{c}</Link>)}
          <Link href={href({ deals: deals ? undefined : "1" })} className={deals ? "chip on" : "chip"} aria-current={deals}>On sale</Link>
        </div>
        <div className="chips" aria-label="Sort">
          {SORTS.map((s) => <Link key={s.value} href={href({ sort: s.value === "featured" ? undefined : s.value })} className={sort === s.value ? "chip alt on" : "chip alt"} aria-current={sort === s.value}>{s.label}</Link>)}
        </div>
      </div>
      {/* key forces the fallback to show again whenever filters change */}
      <Suspense key={JSON.stringify([q, category, sort, deals, page])} fallback={<div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton card-skel" />)}</div>}>
        <Results q={q} category={category} sort={sort} deals={deals} page={page} href={href} />
      </Suspense>
    </div>
  );
}

async function Results({ q, category, sort, deals, page, href }: { q?: string; category?: Category; sort: Sort; deals: boolean; page: number; href: (o: Record<string, string | undefined>) => string }) {
  const { items, total, pages, page: cur } = await searchProducts({ q, category, sort, deals, page });
  if (total === 0) {
    return <div className="empty"><h2>No products match</h2><p>{q ? `Nothing found for “${q}”. ` : ""}Try a different search or clear the filters.</p><Link href="/products" className="btn">Clear filters</Link></div>;
  }
  return (
    <>
      <p className="muted result-count" aria-live="polite">{total} product{total === 1 ? "" : "s"}{q ? ` for “${q}”` : ""}</p>
      <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {pages > 1 && (
        <nav className="pager" aria-label="Pagination">
          {cur > 1 ? <Link className="btn ghost-dark" href={href({ page: String(cur - 1) })}>Previous</Link> : <span />}
          <span className="muted">Page {cur} of {pages}</span>
          {cur < pages ? <Link className="btn ghost-dark" href={href({ page: String(cur + 1) })}>Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
