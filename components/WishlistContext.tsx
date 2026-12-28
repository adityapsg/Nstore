
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface Ctx {
  ids: string[];
  ready: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
}

const WishCtx = createContext<Ctx | null>(null);
const KEY = "nstore-wishlist-v1";

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  // Load saved wishlist when the browser is ready.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);

      if (raw) {
        const parsed: unknown = JSON.parse(raw);

        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item) => typeof item === "string"
          )
        ) {
          setIds([...new Set(parsed)]);
        }
      }
    } catch (error) {
      console.error("Unable to load wishlist:", error);
    } finally {
      setReady(true);
    }
  }, []);

  // Persist changes after the initial load.
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch (error) {
      console.error("Unable to save wishlist:", error);
    }
  }, [ids, ready]);

  const toggle = useCallback((id: string) => {
    setIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ids,
      ready,
      toggle,
      has: (id) => ids.includes(id),
    }),
    [ids, ready, toggle]
  );

  return (
    <WishCtx.Provider value={value}>
      {children}
    </WishCtx.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishCtx);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside <WishlistProvider>"
    );
  }

  return context;
}
