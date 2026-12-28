"use client";
import type { ReactNode } from "react";
import { CartProvider } from "./CartContext";
import { WishlistProvider } from "./WishlistContext";
import { CompareProvider } from "./CompareContext";

export default function Providers({ children }: { children: ReactNode }) {
  return <CartProvider><WishlistProvider><CompareProvider>{children}</CompareProvider></WishlistProvider></CartProvider>;
}
