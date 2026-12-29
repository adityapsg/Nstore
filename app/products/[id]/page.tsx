import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductImage from "@/components/ProductImage";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import ReviewForm from "@/components/ReviewForm";
import CompareButton from "@/components/CompareButton";
import Stars from "@/components/Stars";
import TrackView from "@/components/TrackView";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getAllProducts, getProduct, getRelated, getReviews } from "@/lib/products";
import { FREE_SHIPPING_ABOVE, dateFmt, discountPct, finalPrice, money, saving } from "@/lib/format";

// INCREMENTAL STATIC REGENERATION: built once, served from cache, refreshed at most every 60 s
// (and instantly when a review is posted, via revalidatePath in the server action).
export const revalidate = 60;

export async function generateStaticParams() {
  try { return (await getAllProducts()).map((p) => ({ id: p.id })); } catch { return []; } // no DB at build time: render on first visit instead
}

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(params.id);
  return p ? { title: p.name, description: p.description, openGraph: { title: p.name, description: p.description } } : { title: "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct(params.id);
  if (!p) notFound();
  const [related, reviews] = await Promise.all([getRelated(p), getReviews(p.id)]);
  const d = discountPct(p);
  return (
    <div className="wrap section detail">
      <TrackView id={p.id} />
      <p className="crumbs"><Link href="/">Home</Link> / <Link href={`/products?category=${p.category}`}>{p.category}</Link> / {p.name}</p>
      <div className="detail-grid">
        <div className="detail-art" style={{ "--tc": p.color } as React.CSSProperties}>{d > 0 && <span className="tag">{d}% off</span>}<ProductImage p={p} sizes="(max-width: 960px) 90vw, 500px" priority /></div>
        <div>
          <h1>{p.name}</h1>
          <Stars rating={p.rating} count={p.reviewCount} size="lg" />
          <div className="price big">
            {p.salePrice ? <><b className="sale">{money(p.salePrice)}</b> <s>{money(p.price)}</s> <span className="save">You save {money(saving(p))}</span></> : <b>{money(p.price)}</b>}
          </div>
          <p className="muted small">Inclusive of all taxes. {finalPrice(p) >= FREE_SHIPPING_ABOVE ? "Free delivery." : `Free delivery above ${money(FREE_SHIPPING_ABOVE)}.`}</p>
          <p className="desc">{p.description}</p>
          <ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className={p.stock === 0 ? "stock out" : p.stock < 15 ? "stock low" : "stock"}>{p.stock === 0 ? "Out of stock" : p.stock < 15 ? `Only ${p.stock} left` : "In stock"}</p>
          <p className="muted small">Delivers in 3–6 business days across India.</p>
          <AddToCart product={p} />
          <CompareButton key={p.id} product={p} />
        </div>
      </div>

      <section className="reviews" aria-labelledby="rev">
        <h2 id="rev">Customer reviews</h2>
        <div className="reviews-grid">
          <div>
            {reviews.length === 0 ? <p className="muted">No written reviews yet. Be the first to share what you think.</p> : (
              <ul className="review-list">
                {reviews.map((r) => (
                  <li key={r.id}>
                    <Stars rating={r.rating} />
                    <p>{r.comment}</p>
                    <span className="muted small">{r.author} on {dateFmt(r.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <ReviewForm productId={p.id} />
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="rel">
          <h2 id="rel">More {p.category.toLowerCase()}</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      <RecentlyViewed exclude={p.id} headClassName="toolbar" style={{ marginTop: 48 }} />
    </div>
  );
}
