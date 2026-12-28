
"use client";

import Link from "next/link";
import { useCart } from "@/components/CartContext";
import ProductImage from "@/components/ProductImage";
import {
  FREE_SHIPPING_ABOVE,
  money,
  shippingFor,
} from "@/lib/format";

export default function CartPage() {
  const { items, ready, subtotal, setQty, remove, clear } = useCart();

  if (!ready) {
    return (
      <div className="wrap section">
        <p className="muted">Loading your cart…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap section empty">
        <h1>Your cart is empty</h1>
        <p>Add a product to get started.</p>
        <Link href="/products" className="btn">
          Browse products
        </Link>
      </div>
    );
  }

  const shipping = shippingFor(subtotal);
  const toFree = FREE_SHIPPING_ABOVE - subtotal;

  return (
    <div className="wrap section">
      <h1>Your cart</h1>

      <div className="cart-grid">
        <ul className="lines">
          {items.map((i) => (
            <li key={i.id} className="line">

              <Link
                href={`/products/${i.id}`}
                className="line-thumb"
              >
                <ProductImage
                  p={i}
                  sizes="88px"
                />
              </Link>

              <div className="line-info">
                <Link href={`/products/${i.id}`}>
                  <b>{i.name}</b>
                </Link>

                <span className="muted">
                  {money(i.price)} each
                </span>

                <button
                  className="link"
                  onClick={() => remove(i.id)}
                >
                  Remove
                </button>
              </div>

              <div className="qty">
                <button
                  onClick={() => setQty(i.id, i.qty - 1)}
                  aria-label={`Decrease ${i.name}`}
                >
                  −
                </button>

                <span>{i.qty}</span>

                <button
                  onClick={() => setQty(i.id, i.qty + 1)}
                  aria-label={`Increase ${i.name}`}
                >
                  +
                </button>
              </div>

              <b className="line-total">
                {money(i.price * i.qty)}
              </b>

            </li>
          ))}
        </ul>

        <aside className="summary">
          <h2>Order summary</h2>

          <div className="row">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>

          <div className="row">
            <span>Delivery</span>
            <b>
              {shipping === 0 ? "Free" : money(shipping)}
            </b>
          </div>

          {toFree > 0 && (
            <p className="muted small">
              Add {money(toFree)} more for free delivery.
            </p>
          )}

          <div className="row total">
            <span>Total</span>
            <b>{money(subtotal + shipping)}</b>
          </div>

          <Link href="/checkout" className="btn block">
            Go to checkout
          </Link>

          <button className="link" onClick={clear}>
            Clear cart
          </button>
        </aside>
      </div>
    </div>
  );
}
