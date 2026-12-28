import type { Metadata, Viewport } from "next";
import LiveAvatarWidget from "@/components/LiveAvatarWidget";
import { Manrope } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CompareBar from "@/components/CompareBar";
import ElevenLabsWidget from "@/components/ElevenLabsWidget";

const font = Manrope({
  subsets: ["latin"],
  variable: "--font",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "NStore – Watches, phones and audio in India",
    template: "%s | NStore",
  },
  description:
    "Shop smartwatches, phones and audio with prices in rupees and secure Stripe checkout.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0a18" },
  ],
  colorScheme: "light dark",
};

const themeScript = `(function(){try{var t=localStorage.getItem("nstore-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})()`;

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en-IN" className={font.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="bg-orbs" aria-hidden />

        <Providers>
          <a href="#main" className="skip">
            Skip to content
          </a>

          <Header />

          <main id="main">{children}</main>

          <Footer />

          <CompareBar />

          {modal}

          <ElevenLabsWidget />
          <LiveAvatarWidget />
        </Providers>
      </body>
    </html>
  );
}