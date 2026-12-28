import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// Prices are in whole Indian rupees (₹).
const PRODUCTS = [
  { id: "aura-watch-x", name: "Aura Watch X", category: "Watches", kind: "watch", color: "#8b5cf6", price: 24999, salePrice: 19999, rating: 4.8, reviewCount: 112, stock: 14,
    description: "A round AMOLED smartwatch with a bright always-on display, 5-day battery and built-in GPS for runs, rides and swims.",
    features: ["1.4\" AMOLED always-on display", "Up to 5 days battery", "Built-in GPS + heart-rate sensor", "50 m water resistance"] },
  { id: "pulse-edge", name: "Pulse Edge", category: "Watches", kind: "watch", color: "#22c55e", price: 7999, salePrice: 6499, rating: 4.3, reviewCount: 6, stock: 30,
    description: "A light fitness tracker watch with sleep tracking, step goals and a bright square-round face.",
    features: ["Sleep and stress tracking", "7-day battery", "Swim-proof design", "Phone notifications"] },
  { id: "lumen-12-pro", name: "Lumen 12 Pro", category: "Phones", kind: "phone", color: "#a3c9a0", price: 79999, rating: 4.5, reviewCount: 2, stock: 8,
    description: "A flagship phone with a triple camera bar, a fast AI-assisted processor and a 120 Hz display.",
    features: ["6.7\" 120 Hz OLED", "50 MP triple camera", "256 GB storage", "All-day battery"] },
  { id: "lumen-12", name: "Lumen 12", category: "Phones", kind: "phone", color: "#e5b5a3", price: 54999, salePrice: 49999, rating: 4.4, reviewCount: 9, stock: 20,
    description: "The everyday Lumen: a crisp screen, great camera and clean software that stays fast.",
    features: ["6.3\" 90 Hz OLED", "48 MP dual camera", "128 GB storage", "Fast wireless charging"] },
  { id: "buds-pro-2", name: "Buds Pro 2", category: "Audio", kind: "buds", color: "#ec4899", price: 14999, salePrice: 12999, rating: 5.0, reviewCount: 1, stock: 40,
    description: "Active noise-cancelling earbuds with a pocket-size wireless charging case.",
    features: ["Active noise cancelling", "Transparency mode", "8 h listening (30 h with case)", "IPX4 sweat resistance"] },
  { id: "buds-pro", name: "Buds Pro", category: "Audio", kind: "buds", color: "#38bdf8", price: 9999, rating: 3.8, reviewCount: 6, stock: 25,
    description: "Comfortable earbuds with rich bass and a reliable Bluetooth connection.",
    features: ["Active noise cancelling", "Multipoint pairing", "7 h listening", "USB-C case"] },
  { id: "buds-a", name: "Buds A-Series", category: "Audio", kind: "buds", color: "#1f2937", price: 4999, rating: 4.0, reviewCount: 11, stock: 60,
    description: "Great-value earbuds that stay put during workouts.",
    features: ["Secure-fit wing tips", "6 h listening", "Quick pairing", "Compact case"] },
  { id: "wired-earphones", name: "Wired Earphones", category: "Audio", kind: "earphones", color: "#9ca3af", price: 1499, salePrice: 1199, rating: 4.1, reviewCount: 33, stock: 100,
    description: "Simple, tangle-resistant wired earphones with an inline mic.",
    features: ["USB-C connector", "Inline mic and remote", "Tangle-free cable", "Three ear-tip sizes"] },
  { id: "studio-headphones", name: "Studio Headphones", category: "Audio", kind: "headphones", color: "#475569", price: 12999, salePrice: 7999, rating: 4.6, reviewCount: 58, stock: 12,
    description: "Over-ear headphones tuned for long listening sessions with soft memory-foam cushions.",
    features: ["40 mm drivers", "30 h battery", "Foldable design", "Wired and wireless modes"] },
  { id: "sport-watch-s", name: "Sport Watch S", category: "Watches", kind: "watch", color: "#f97316", price: 11999, rating: 4.2, reviewCount: 21, stock: 18,
    description: "A rugged sport watch with a bright display, lap tracking and 40+ workout modes.",
    features: ["40+ workout modes", "Dual-band GPS", "10-day battery", "Scratch-resistant glass"] },
  { id: "pocket-speaker", name: "Pocket Speaker", category: "Audio", kind: "speaker", color: "#14b8a6", price: 3999, salePrice: 2999, rating: 4.4, reviewCount: 40, stock: 45,
    description: "A pocket-size Bluetooth speaker with surprisingly full sound.",
    features: ["12 h playtime", "IP67 waterproof", "Stereo pairing", "USB-C charging"] },
  { id: "lumen-lite", name: "Lumen Lite", category: "Phones", kind: "phone", color: "#cbd5e1", price: 17999, rating: 4.0, reviewCount: 15, stock: 33,
    description: "A budget-friendly phone that covers the basics very well.",
    features: ["6.1\" LCD", "Dual camera", "128 GB storage", "2-day battery"] },
];

async function main() {
  for (const [i, p] of PRODUCTS.entries()) {
    const data = { ...p, salePrice: p.salePrice ?? null, sortOrder: i };
    const { stock: _keepLiveStock, ...rest } = data; // re-seeding must not reset live stock
    await db.product.upsert({ where: { id: p.id }, create: data, update: rest });
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
