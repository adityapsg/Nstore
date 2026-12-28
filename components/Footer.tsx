import Link from "next/link";
import { FREE_SHIPPING_ABOVE, money } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div>
          <b className="logo small"><span className="logo-mark" aria-hidden>N</span>NStore</b>
          <p className="muted">Watches, phones and audio, priced in rupees. Free delivery above {money(FREE_SHIPPING_ABOVE)}.</p>
        </div>
        <div><b>Shop</b><Link href="/products?category=Watches">Watches</Link><Link href="/products?category=Phones">Phones</Link><Link href="/products?category=Audio">Audio</Link><Link href="/products?deals=1">Deals</Link></div>
        <div><b>Help</b><Link href="/orders">Track your order</Link><Link href="/contact">Contact us</Link><Link href="/about">About NStore</Link></div>
        <div><b>Payments</b><p className="muted">Secure checkout by Stripe. Card details never touch our servers.</p></div>
      </div>
      <div className="wrap footer-end muted">© {new Date().getFullYear()} NStore. A demo store.</div>
    </footer>
  );
}
