
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Kind } from "@/lib/types";
import { money } from "@/lib/format";

export interface Slide {
  id: string;
  name: string;
  kind: Kind;
  color: string;
  save: number;
  text: string;
}

export default function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (
      slides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const t = setInterval(
      () => setI((n) => (n + 1) % slides.length),
      6500
    );

    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const s = slides[i];

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured deals"
    >
      <div className="hero-fx" aria-hidden>
        <i className="orb o1" />
        <i className="orb o2" />
        <i className="orb o3" />
        <i className="grid-fx" />
      </div>

      <div className="wrap hero-in">
        <div className="hero-copy" key={s.id}>
          <p className="hero-kicker">
            <span className="pulse" aria-hidden />
            {s.save > 0
              ? `Save up to ${money(s.save)}`
              : "New in store"}
          </p>

          <h1>{s.name}</h1>

          <p className="hero-text">{s.text}</p>

          <div className="hero-cta">
            <Link href={`/products/${s.id}`} className="btn light">
              Shop {s.name}
            </Link>

            <Link href="/products?deals=1" className="btn ghost">
              All deals
            </Link>
          </div>

          <ul className="hero-points" aria-label="Highlights">
            <li>Prices in ₹</li>
            <li>Secure Stripe checkout</li>
            <li>3–6 day delivery</li>
          </ul>
        </div>

        <div className="hero-art" aria-hidden>
          <span className="ring r1" />
          <span className="ring r2" />

          <span className="float-chip c1">
            <b>4.8★</b> top rated
          </span>

          <span className="float-chip c2">
            <b>Free</b> delivery ₹2,000+
          </span>

          <div className="hero-product">
            <Image
              src={`/products/${s.id}.png`}
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 80vw, 380px"
              style={{ objectFit: "contain" }}
            />
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="dots">
          {slides.map((x, n) => (
            <button
              key={x.id}
              aria-label={`Show ${x.name}`}
              aria-current={n === i}
              className={n === i ? "on" : ""}
              onClick={() => setI(n)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
