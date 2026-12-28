"use client";
import { useWishlist } from "./WishlistContext";

export default function WishlistButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { has, toggle, ready } = useWishlist();
  const on = ready && has(id);
  return (
    <button type="button" className={`heart ${on ? "on" : ""} ${className}`} aria-pressed={on} aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} onClick={() => toggle(id)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20s-7-4.4-9.2-9A5.2 5.2 0 0 1 12 6.2 5.2 5.2 0 0 1 21.2 11C19 15.6 12 20 12 20z" /></svg>
    </button>
  );
}
