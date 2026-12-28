import type { Product } from "./types";

// Indian digit grouping: ₹1,24,999
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
export const money = (n: number) => inr.format(n);

export const finalPrice = (p: Pick<Product, "price" | "salePrice">) => p.salePrice ?? p.price;
export const discountPct = (p: Pick<Product, "price" | "salePrice">) =>
  p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0;
export const saving = (p: Pick<Product, "price" | "salePrice">) => (p.salePrice ? p.price - p.salePrice : 0);

// Shared by the checkout page (display) and the server action (what is actually charged).
export const FREE_SHIPPING_ABOVE = 2000;
export const SHIPPING_FEE = 99;
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE);

export const dateFmt = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
