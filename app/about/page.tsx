import Link from "next/link";
import type { Metadata } from "next";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE, money } from "@/lib/format";

export const metadata: Metadata = { title: "About NStore" };

// No dynamic data, so Next.js prerenders this page at build time (static rendering).
export default function AboutPage() {
  return (
    <div className="wrap section narrow prose">
      <h1>About NStore</h1>
      <p>NStore is a small shop for watches, phones and audio. Every price is in rupees and includes taxes, so the number you see is the number you pay.</p>
      <h2>Delivery</h2>
      <p>We deliver across India in 3–6 business days. Delivery is free above {money(FREE_SHIPPING_ABOVE)}; otherwise it’s {money(SHIPPING_FEE)}.</p>
      <h2>Payments</h2>
      <p>Payments are processed by Stripe on its own secure page. We never see or store your card details.</p>
      <p><Link href="/contact" className="link">Questions? Contact us.</Link></p>
    </div>
  );
}
