import Link from "next/link";
import ProductImage from "./ProductImage";
import Stars from "./Stars";
import WishlistButton from "./WishlistButton";
import CompareButton from "./CompareButton";
import type { Product } from "@/lib/types";
import { discountPct, money } from "@/lib/format";

export default function ProductCard({ p }: { p: Product }) {
  const d = discountPct(p);
  return (
    <article className="card" style={{ "--tc": p.color } as React.CSSProperties}>
      <Link href={`/products/${p.id}`} className="thumb" aria-label={p.name}>
        {d > 0 && <span className="tag">{d}% off</span>}
        <ProductImage p={p} sizes="(max-width: 560px) 90vw, (max-width: 960px) 45vw, 280px" />
      </Link>
      <WishlistButton id={p.id} name={p.name} />
      <div className="card-body">
        <span className="cat">{p.category}</span>
        <h3><Link href={`/products/${p.id}`}>{p.name}</Link></h3>
        <Stars rating={p.rating} count={p.reviewCount} />
        <div className="price">
          {p.salePrice ? <><b className="sale">{money(p.salePrice)}</b> <s>{money(p.price)}</s></> : <b>{money(p.price)}</b>}
        </div>
        {p.stock === 0 ? <span className="stock out">Out of stock</span> : p.stock < 15 ? <span className="stock low">Only {p.stock} left</span> : null}
        <CompareButton product={p} />
      </div>
    </article>
  );
}
