import type { Product as Row } from "@prisma/client";
import { db } from "./db";
import { saving } from "./format";
import type { Category, Kind, Product, ReviewItem } from "./types";

// Server-only data access (Prisma). Client components import types/format helpers, never this file.
const toProduct = (r: Row): Product => ({
  id: r.id, name: r.name, category: r.category as Category, kind: r.kind as Kind, color: r.color,
  price: r.price, salePrice: r.salePrice ?? undefined, rating: r.rating, reviewCount: r.reviewCount,
  stock: r.stock, description: r.description, features: r.features,
});

export type Sort = "featured" | "low" | "high" | "rating";
export const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const eff = (p: Product) => p.salePrice ?? p.price;
// Weighted score so one 5-star review doesn't outrank 100 reviews averaging 4.8.
const score = (p: Product) => (p.rating * p.reviewCount + 4 * 5) / (p.reviewCount + 5);

export async function searchProducts(o: { q?: string; category?: Category; deals?: boolean; sort?: Sort; page?: number; pageSize?: number }) {
  const { q, category, deals, sort = "featured", page = 1, pageSize = 8 } = o;
  const rows = await db.product.findMany({
    where: {
      ...(category ? { category } : {}),
      ...(deals ? { salePrice: { not: null } } : {}),
      ...(q ? { OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ] } : {}),
    },
    orderBy: { sortOrder: "asc" },
  });
  let list = rows.map(toProduct);
  if (sort === "low") list.sort((a, b) => eff(a) - eff(b));
  if (sort === "high") list.sort((a, b) => eff(b) - eff(a));
  if (sort === "rating") list.sort((a, b) => score(b) - score(a));
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(Math.max(1, page), pages);
  return { items: list.slice((cur - 1) * pageSize, cur * pageSize), total, pages, page: cur };
}

export async function getAllProducts(): Promise<Product[]> {
  return (await db.product.findMany({ orderBy: { sortOrder: "asc" } })).map(toProduct);
}

export async function getProduct(id: string): Promise<Product | null> {
  const r = await db.product.findUnique({ where: { id } });
  return r ? toProduct(r) : null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  return (await db.product.findMany({ where: { id: { in: ids } }, orderBy: { sortOrder: "asc" } })).map(toProduct);
}

export async function getNewArrivals(n: number) {
  return (await db.product.findMany({ orderBy: { sortOrder: "asc" }, take: n })).map(toProduct);
}

export async function getDeals(n: number) {
  const rows = await db.product.findMany({ where: { salePrice: { not: null } } });
  return rows.map(toProduct).sort((a, b) => saving(b) - saving(a)).slice(0, n);
}

export async function getTopRated(n: number) {
  return (await getAllProducts()).sort((a, b) => score(b) - score(a)).slice(0, n);
}

export async function getRelated(p: Product, n = 4) {
  const rows = await db.product.findMany({ where: { category: p.category, id: { not: p.id } }, orderBy: { sortOrder: "asc" }, take: n });
  return rows.map(toProduct);
}

export async function getReviews(productId: string): Promise<ReviewItem[]> {
  return db.review.findMany({ where: { productId }, orderBy: { createdAt: "desc" }, take: 20 });
}
