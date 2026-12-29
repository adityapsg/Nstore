import AddToCart from "@/components/AddToCart";
import CompareButton from "@/components/CompareButton";
import ProductImage from "@/components/ProductImage";
import Stars from "@/components/Stars";
import TrackView from "@/components/TrackView";
import { getProduct } from "@/lib/products";
import { discountPct, money } from "@/lib/format";

// INTERCEPTING ROUTE: shown on in-app navigation to /products/[id]. Refresh or a shared link gets the full page.
export const dynamic = "force-dynamic";

export default async function QuickView({ params }: { params: { id: string } }) {
  const p = await getProduct(params.id);
  if (!p) return <p>This product is no longer available.</p>;
  const d = discountPct(p);
  return (
    <div className="quick-grid">
      <TrackView key={p.id} id={p.id} />
      <div className="detail-art" style={{ "--tc": p.color } as React.CSSProperties}>
        {d > 0 && <span className="tag">{d}% off</span>}
        <ProductImage p={p} sizes="(max-width: 700px) 80vw, 360px" priority />
      </div>
      <div>
        <h2>{p.name}</h2>
        <Stars rating={p.rating} count={p.reviewCount} />
        <div className="price big">
          {p.salePrice ? <><b className="sale">{money(p.salePrice)}</b> <s>{money(p.price)}</s></> : <b>{money(p.price)}</b>}
        </div>
        <p className="desc">{p.description}</p>
        <AddToCart key={p.id} product={p} />
        <CompareButton key={`compare-${p.id}`} product={p} />
        {/* A plain <a> on purpose: a full load skips interception and opens the real product page. */}
        <p><a className="link" href={`/products/${p.id}`}>View full details and reviews</a></p>
      </div>
    </div>
  );
}
