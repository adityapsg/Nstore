"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartContext";
import WishlistButton from "./WishlistButton";
import type { Product } from "@/lib/types";
import { finalPrice } from "@/lib/format";

export default function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const max = Math.min(10, product.stock);
  if (product.stock === 0) return <p className="stock out">Out of stock</p>;
  return (
    <div className="buy">
      <div className="buy-row">
        <div className="qty" aria-label="Quantity">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
          <span aria-live="polite">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="Increase quantity">+</button>
        </div>
        <button className="btn grow" onClick={() => {
          add({ id: product.id, name: product.name, price: finalPrice(product), kind: product.kind, color: product.color }, qty);
          setAdded(true); setTimeout(() => setAdded(false), 3000);
        }}>Add to cart</button>
        <WishlistButton id={product.id} name={product.name} className="bordered" />
      </div>
      {added && <p className="added" role="status">Added to cart. <Link href="/cart">View cart</Link> or <Link href="/checkout">check out now</Link></p>}
    </div>
  );
}
