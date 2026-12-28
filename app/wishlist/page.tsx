
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/components/WishlistContext";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
  const { ids, ready } = useWishlist();

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const key = ids.join(",");

  useEffect(() => {
    if (!ready) return;

    if (!key) {
      setItems([]);
      setLoading(false);
      setError("");
      return;
    }

    let active = true;

    async function loadWishlist() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/products?ids=${encodeURIComponent(key)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to load wishlist products.");
        }

        const data: Product[] = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid wishlist response.");
        }

        if (active) {
          setItems(data.filter((product) => ids.includes(product.id)));
        }
      } catch (err) {
        console.error("Wishlist loading error:", err);

        if (active) {
          setError("Unable to load your wishlist. Please try again.");
          setItems([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, [key, ready]);

  if (!ready || loading) {
    return (
      <div className="wrap section">
        <p className="muted">Loading your wishlist…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wrap section empty">
        <h1>Wishlist unavailable</h1>
        <p>{error}</p>
        <button
          className="btn"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap section empty">
        <h1>Your wishlist is empty</h1>
        <p>Tap the heart on any product to save it here.</p>
        <Link href="/products" className="btn">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap section">
      <h1>Your wishlist ({items.length})</h1>

      <div className="grid">
        {items.map((product) => (
          <ProductCard key={product.id} p={product} />
        ))}
      </div>
    </div>
  );
}
