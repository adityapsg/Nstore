# NStore: Next.js 14 (App Router) + PostgreSQL + Stripe

Prices are in Indian rupees (₹). Products, orders and reviews live in PostgreSQL (Prisma). Payments run through Stripe Checkout.

## Setup
```bash
npm install
cp .env.example .env        # then fill in the Stripe keys
npm run db:up               # PostgreSQL in Docker (or point DATABASE_URL at your own server)
npm run db:push             # create the tables
npm run db:seed             # load the 12 products
npm run dev                 # http://localhost:3000
```
In a second terminal, forward Stripe webhooks (needs the [Stripe CLI](https://stripe.com/docs/stripe-cli)):
```bash
npm run stripe:listen       # copy the printed whsec_... into STRIPE_WEBHOOK_SECRET, restart dev
```
Test card: `4242 4242 4242 4242`, any future expiry, any CVC.

## Pages and how Next.js renders them
| Route | Rendering | Next.js features shown |
|---|---|---|
| `/` | SSR (`force-dynamic`) | Async Server Components, `<Suspense>` streaming |
| `/products` | SSR | Filters, sort and pagination from `searchParams` (works without JS) |
| `/products/[id]` | ISR (`revalidate = 60`) | `generateStaticParams`, `generateMetadata`, `revalidatePath` from a Server Action |
| `/cart`, `/wishlist` | CSR | Client state in `localStorage`; wishlist uses a Route Handler (`/api/products`) |
| `/checkout` | CSR + Server Action | Zod validation on client and server; the action prices the order from the DB |
| `/order/[id]` | SSR | Verifies the Stripe session on return; `AutoRefresh` while pending |
| `/orders` | SSR | Order lookup by ID + email (GET form) |
| `/about` | Static | Prerendered at build |
| `/contact` | Server Action | `useFormState` / `useFormStatus` |
| `/admin` | SSR + `middleware.ts` | Basic-auth protected dashboard (set `ADMIN_PASSWORD`) |
| `/api/webhooks/stripe` | Route Handler | Signature-verified webhook marks orders paid and reduces stock |
| `sitemap.xml`, `robots.txt` | Metadata routes | `app/sitemap.ts`, `app/robots.ts` |

Also: `loading.tsx`, `error.tsx`, `not-found.tsx`, `next/font`, and per-page metadata.

## Payment flow
1. Checkout page validates the address, then calls the `startCheckout` Server Action.
2. The action re-reads prices and stock from PostgreSQL, saves a `PENDING` order and creates a Stripe Checkout Session in INR (amounts in paise).
3. The customer pays on Stripe's page and returns to `/order/[id]`.
4. The webhook (and the return page, as a fast path) flips the order to `PAID` once, and decrements stock.

## Notes
- Edit prices in `prisma/seed.ts`, then run `npm run db:seed` (re-seeding keeps live stock).
- Delivery: free above ₹2,000, otherwise ₹99 (`lib/format.ts`).
- `ProductArt.tsx` still draws SVGs. Swap in `next/image` when you have photos.

## Theming (light / dark)
- The toggle lives in the header (`components/ThemeToggle.tsx`). The choice is saved in `localStorage` (`nstore-theme`); first visit follows the OS setting.
- `app/layout.tsx` sets `<html data-theme>` with a tiny inline script before first paint, so there is no flash of the wrong theme.
- All colours are CSS variables at the top of `app/globals.css` (`:root` for light, `:root[data-theme="dark"]` for dark). Change a token there and both the pages and the components follow.
