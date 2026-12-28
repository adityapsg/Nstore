"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-runs the server component every few seconds (used while a payment is still being confirmed). */
export default function AutoRefresh({ every = 4000, times = 8 }: { every?: number; times?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => { if (++n > times) clearInterval(t); else router.refresh(); }, every);
    return () => clearInterval(t);
  }, [router, every, times]);
  return null;
}
