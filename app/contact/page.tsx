import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  return (
    <div className="wrap section narrow">
      <h1>Contact us</h1>
      <p className="muted">Ask about an order, a product or delivery. Messages are saved to our database and we reply by email.</p>
      <ContactForm />
    </div>
  );
}
