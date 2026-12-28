"use client";
import { createContext, useContext, useEffect, useMemo, useReducer, useState, ReactNode } from "react";
import type { Kind } from "@/lib/types";

export interface CartItem { id: string; name: string; price: number; kind: Kind; color: string; qty: number; }
type Action =
  | { type: "load"; items: CartItem[] }
  | { type: "add"; item: Omit<CartItem, "qty">; qty: number }
  | { type: "setQty"; id: string; qty: number }
  | { type: "remove"; id: string }
  | { type: "clear" };

function reducer(state: CartItem[], a: Action): CartItem[] {
  switch (a.type) {
    case "load": return a.items;
    case "add": {
      const found = state.find((i) => i.id === a.item.id);
      if (found) return state.map((i) => (i.id === a.item.id ? { ...i, qty: Math.min(10, i.qty + a.qty) } : i));
      return [...state, { ...a.item, qty: Math.min(10, a.qty) }];
    }
    case "setQty": return state.map((i) => (i.id === a.id ? { ...i, qty: Math.max(1, Math.min(10, a.qty)) } : i));
    case "remove": return state.filter((i) => i.id !== a.id);
    case "clear": return [];
  }
}

interface Ctx {
  items: CartItem[]; count: number; subtotal: number; ready: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void; clear: () => void;
}
const CartCtx = createContext<Ctx | null>(null);
const KEY = "nstore-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);

  // Cart lives only in the browser (client side) – load after mount to avoid hydration mismatch.
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) dispatch({ type: "load", items: JSON.parse(raw) }); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} } }, [items, ready]);

  const value = useMemo<Ctx>(() => ({
    items, ready,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
    add: (item, qty = 1) => dispatch({ type: "add", item, qty }),
    setQty: (id, qty) => dispatch({ type: "setQty", id, qty }),
    remove: (id) => dispatch({ type: "remove", id }),
    clear: () => dispatch({ type: "clear" }),
  }), [items, ready]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}
