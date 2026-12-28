import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const pages = ["", "/products", "/about", "/contact", "/orders"].map((p) => ({ url: `${base}${p}` }));
  try {
    const products = await getAllProducts();
    return [...pages, ...products.map((p) => ({ url: `${base}/products/${p.id}` }))];
  } catch {
    return pages;
  }
}
