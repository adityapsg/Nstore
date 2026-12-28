"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";

export const MAX_COMPARE = 3;
export const MIN_COMPARE = 2;
// Set to false if you want to allow comparing, say, a phone with a speaker.
const SAME_CATEGORY_ONLY = true;

export type CompareItem = Pick<Product, "id" | "name" | "category" | "kind" | "color">;

interface Ctx {
  items: CompareItem[];
  ready: boolean;
  has: (id: string) => boolean;
  /** Adds or removes a product. Returns a message if it could not be added. */
  toggle: (p: CompareItem) => string | null;
  remove: (id: string) => void;
  clear: () => void;
}

const CompareCtx = createContext<Ctx | null>(null);
const KEY = "nstore-compare-v1";

const isItem = (x: unknown): x is CompareItem => {
  const i = x as Partial<CompareItem> | null;
  return !!i && [i.id, i.name, i.category, i.kind, i.color].every((v) => typeof v === "string");
};

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(parsed)) setItems(parsed.filter(isItem).slice(0, MAX_COMPARE));
    } catch (error) {
      console.error("Unable to load compare list:", error);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to save compare list:", error);
    }
  }, [items, ready]);

  const remove = useCallback((id: string) => setItems((cur) => cur.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const toggle = useCallback(
    (p: CompareItem) => {
      if (items.some((i) => i.id === p.id)) {
        remove(p.id);
        return null;
      }
      if (items.length >= MAX_COMPARE) {
        return `You can compare up to ${MAX_COMPARE} products. Remove one first.`;
      }
      if (SAME_CATEGORY_ONLY && items.length > 0 && items[0].category !== p.category) {
        return `Your list has ${items[0].category}. Clear it to compare ${p.category}.`;
      }
      // Keep only the fields the tray needs.
      setItems([...items, { id: p.id, name: p.name, category: p.category, kind: p.kind, color: p.color }]);
      return null;
    },
    [items, remove]
  );

  const value = useMemo<Ctx>(
    () => ({ items, ready, toggle, remove, clear, has: (id) => items.some((i) => i.id === id) }),
    [items, ready, toggle, remove, clear]
  );

  return <CompareCtx.Provider value={value}>{children}</CompareCtx.Provider>;
}

export function useCompare() {
  const c = useContext(CompareCtx);
  if (!c) throw new Error("useCompare must be used inside <CompareProvider>");
  return c;
}
