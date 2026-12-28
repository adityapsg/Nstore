"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  useEffect(() => { setQ(params.get("q") ?? ""); }, [params]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = q.trim();
    router.push(t ? `/products?q=${encodeURIComponent(t)}` : "/products");
  };
  return (
    <form className="search" role="search" onSubmit={submit}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search watches, phones, audio" aria-label="Search products" />
    </form>
  );
}
