
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { useCart } from "@/components/CartContext";
import ProductImage from "@/components/ProductImage";
import { startCheckout } from "./actions";
import { money, shippingFor } from "@/lib/format";
import { STATES } from "@/lib/india";
import { shippingSchema, type Shipping } from "@/lib/validation";

const TEXT_FIELDS: {
  name: keyof Shipping;
  label: string;
  type: string;
  auto: string;
  wide?: boolean;
  mode?: "numeric" | "tel";
}[] = [
  { name: "fullName", label: "Full name", type: "text", auto: "name" },
  { name: "email", label: "Email", type: "email", auto: "email" },
  { name: "phone", label: "Mobile number", type: "tel", auto: "tel", mode: "tel" },
  { name: "address", label: "Address", type: "text", auto: "street-address", wide: true },
  { name: "city", label: "City", type: "text", auto: "address-level2" },
  { name: "zip", label: "PIN code", type: "text", auto: "postal-code", mode: "numeric" },
];

function Checkout() {
  const { items, ready, subtotal } = useCart();

  const cancelled = useSearchParams().get("cancelled");

  const [v, setV] = useState<Record<keyof Shipping, string>>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof Shipping, string>>
  >({});

  const [formError, setFormError] = useState("");
  const [pending, start] = useTransition();

  if (!ready) {
    return (
      <div className="wrap section">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap section empty">
        <h1>Nothing to check out</h1>
        <p>Your cart is empty.</p>
        <Link href="/products" className="btn">
          Browse products
        </Link>
      </div>
    );
  }

  const shipping = shippingFor(subtotal);

  const set = (key: keyof Shipping, value: string) => {
    setV((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    setFormError("");

    const parsed = shippingSchema.safeParse(v);

    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof Shipping, string>> = {};

      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Shipping;

        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }

      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    start(async () => {
      const result = await startCheckout({
        items: items.map((item) => ({
          id: item.id,
          qty: item.qty,
        })),
        shipping: parsed.data,
      });

      if ("url" in result) {
        window.location.assign(result.url);
        return;
      }

      setFormError(result.error);

      if (result.fieldErrors) {
        setErrors(
          result.fieldErrors as Partial<
            Record<keyof Shipping, string>
          >
        );
      }
    });
  };

  return (
    <div className="wrap section">
      <h1>Checkout</h1>

      {cancelled && (
        <p className="notice" role="status">
          Payment was cancelled. Your cart is still here whenever you’re ready.
        </p>
      )}

      <div className="cart-grid">
        <form onSubmit={submit} noValidate className="form">
          <h2>Delivery details</h2>

          <div className="fields">
            {TEXT_FIELDS.slice(0, 5).map((field) => (
              <label
                key={field.name}
                className={field.wide ? "wide" : ""}
              >
                {field.label}

                <input
                  type={field.type}
                  inputMode={field.mode}
                  autoComplete={field.auto}
                  value={v[field.name]}
                  aria-invalid={!!errors[field.name]}
                  onChange={(e) =>
                    set(field.name, e.target.value)
                  }
                />

                {errors[field.name] && (
                  <span className="err" role="alert">
                    {errors[field.name]}
                  </span>
                )}
              </label>
            ))}

            <label>
              State

              <select
                value={v.state}
                autoComplete="address-level1"
                aria-invalid={!!errors.state}
                onChange={(e) => set("state", e.target.value)}
              >
                <option value="">Choose state…</option>

                {STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>

              {errors.state && (
                <span className="err" role="alert">
                  {errors.state}
                </span>
              )}
            </label>

            {TEXT_FIELDS.slice(5).map((field) => (
              <label key={field.name}>
                {field.label}

                <input
                  type={field.type}
                  inputMode={field.mode}
                  autoComplete={field.auto}
                  maxLength={6}
                  value={v[field.name]}
                  aria-invalid={!!errors[field.name]}
                  onChange={(e) =>
                    set(field.name, e.target.value)
                  }
                />

                {errors[field.name] && (
                  <span className="err" role="alert">
                    {errors[field.name]}
                  </span>
                )}
              </label>
            ))}
          </div>

          <p className="muted small">
            We deliver across India. You’ll pay on Stripe’s secure page next.
          </p>

          {formError && (
            <p className="err" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="btn"
            disabled={pending}
          >
            {pending
              ? "Opening secure payment…"
              : `Pay ${money(subtotal + shipping)}`}
          </button>
        </form>

        <aside className="summary">
          <h2>Order summary</h2>

          <ul className="mini">
            {items.map((item) => (
              <li
                key={item.id}
                style={{
                  alignItems: "center",
                  justifyContent: "flex-start",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    minWidth: 56,
                    borderRadius: 10,
                    overflow: "hidden",
                    padding: 4,
                    background: "var(--thumb-bg)",
                  }}
                >
                  <ProductImage
                    p={{
                      id: item.id,
                      name: item.name,
                      kind: item.kind,
                      color: item.color,
                    }}
                    sizes="56px"
                  />
                </div>

                <span style={{ flex: 1 }}>
                  {item.name} × {item.qty}
                </span>

                <b>{money(item.price * item.qty)}</b>
              </li>
            ))}
          </ul>

          <div className="row">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>

          <div className="row">
            <span>Delivery</span>
            <b>{shipping === 0 ? "Free" : money(shipping)}</b>
          </div>

          <div className="row total">
            <span>Total</span>
            <b>{money(subtotal + shipping)}</b>
          </div>

          <Link href="/cart" className="link">
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap section">
          <p className="muted">Loading…</p>
        </div>
      }
    >
      <Checkout />
    </Suspense>
  );
}
