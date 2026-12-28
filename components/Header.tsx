"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import SearchBox from "./SearchBox";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/products", label: "Shop" },
  { href: "/products?deals=1", label: "Deals" },
  { href: "/orders", label: "Track order" },
  { href: "/about", label: "About" },
];

export default function Header() {
  const { count, ready } = useCart();
  const wish = useWishlist();
  const path = usePathname();
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/" className="logo"><span className="logo-mark" aria-hidden>N</span>NStore</Link>
        <Suspense fallback={<div className="search" />}><SearchBox /></Suspense>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => <Link key={n.label} href={n.href} aria-current={path === n.href.split("?")[0] && n.href.indexOf("?") === -1 ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <div className="actions">
          <ThemeToggle />
          <Link href="/wishlist" className="icon-btn" aria-label={`Wishlist, ${wish.ready ? wish.ids.length : 0} items`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20s-7-4.4-9.2-9A5.2 5.2 0 0 1 12 6.2 5.2 5.2 0 0 1 21.2 11C19 15.6 12 20 12 20z" /></svg>
            {wish.ready && wish.ids.length > 0 && <span className="badge">{wish.ids.length}</span>}
          </Link>
          <Link href="/cart" className="icon-btn" aria-label={`Cart, ${ready ? count : 0} items`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
            {ready && count > 0 && <span className="badge">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
