# Clownery

Sarcastic merch and streetwear store. Blue gradient theme and animal mascots, built from the Figma home page design. Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Prisma 6 + Postgres (Supabase). Cash on Delivery only. No paid services.

## Setup

1. Create a free project at supabase.com. Open **Connect > ORMs > Prisma** and copy both connection strings.
2. Copy `.env.example` to `.env` and paste them into `DATABASE_URL` (pooled, port 6543) and `DIRECT_URL` (direct, port 5432).
3. Run:

```bash
npm install
npm run dev        # http://localhost:3000
```

First time (and after changing `prisma/schema.prisma`): `npm run db:push` creates or updates the tables in Supabase. There is no seed data: add products, collections and articles in `/admin`.

Production: `npm run build && npm start`.

Reset all data: `npx prisma db push --force-reset` (deletes everything).

Tests: `npm test` (pricing and slug checks).

## Environment variables (`.env`)

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | Supabase pooled connection (port 6543, `?pgbouncer=true&connection_limit=1`) | none |
| `DIRECT_URL` | Supabase direct connection (port 5432), used to create tables | none |
| `ADMIN_PASSWORD` | Password for `/admin` | `clown-admin` (**change before deploying**) |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL for sitemap, canonical, Open Graph and JSON-LD | `http://localhost:3000` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Admin image uploads go to Supabase Storage (public bucket `ProductImages`, override with `SUPABASE_BUCKET`). Required on Vercel. Unset: uploads are saved to `public/images/uploads` | none |

## Admin

Go to `/admin` and log in with `ADMIN_PASSWORD`.

- `/admin/orders`: list, filter by status, view details, change status (Pending, Confirmed, Shipped, Delivered, Cancelled)
- `/admin/products`: add, edit, delete
- `/admin/articles`: add, edit, delete

## Changing things

| What | Where |
| --- | --- |
| Brand name, contact details, WhatsApp, socials | `lib/config.ts` → `SITE` |
| Customer reviews on the home page (real reviews only) | `lib/config.ts` → `REVIEWS` |
| Sale link in the Collections menu | `lib/config.ts` → `SALE` (`enabled: false` hides it) |
| Currency symbol / code / decimals | `lib/config.ts` → `CURRENCY` (prices are stored as whole units) |
| Free shipping threshold, shipping fee | `lib/config.ts` → `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE` |
| Categories | `lib/config.ts` → `CATEGORIES` (card image: `public/images/categories/<slug>.svg`) |
| Home page headline, CTA, section titles, mascot positions | top of `app/page.tsx` (`HERO`, `SECTIONS`, `CHARACTERS`) |
| Top Selling section | mark products **Featured** in admin (topped up with newest) |
| Promo codes | `lib/promos.ts` (server only, never sent to the browser) |
| Products, sale prices, colours | Admin panel (Compare-at price; Colours: name, swatch and that colour's photos) |
| Colours (blue gradient, card blue), radius, fonts, buttons | `app/globals.css` → `@theme` tokens, `--brand-gradient`, `@layer components` |
| Fonts | Montserrat (UI), Urbanist (product cards), Unbounded (headlines, free stand-in for Akira Expanded), self-hosted via `@fontsource`, imported in `app/layout.tsx` |
| Logo, mascots, tee photos, footer icons | `public/images/brand/` (overwrite with same names) |
| Default share image | `app/opengraph-image.tsx` (or drop in `app/opengraph-image.png`) |
| Favicon | `app/icon.svg` |

### Images

Placeholders live in `public/images/` (products are 3:4 portrait, 900×1200; hero and banners are wide). Each product has a **Front** image (main shot) and an optional **Back** image (shows on hover), plus per-colour photos shown on the product page when that colour is picked. Use the **Upload** buttons in admin (JPG, PNG, WebP, AVIF or GIF, max 4 MB), or type a `/images/...` path or `https://` URL. Full `https://` URLs also work. Any format the browser supports is fine (JPG, PNG, WebP, SVG).

## Deploy on Vercel

1. Import the GitHub repo in Vercel.
2. Add the environment variables `DATABASE_URL`, `DIRECT_URL`, `ADMIN_PASSWORD` (strong, new) and `NEXT_PUBLIC_SITE_URL` (your live URL).
3. Deploy. The build runs `prisma db push`, so new tables and columns are created automatically.

## How it works

- **Cart**: React context + `localStorage` (`components/cart.tsx`). On load it refreshes names and prices from the server and drops deleted products.
- **Checkout**: one Zod schema (`lib/validation.ts`) validates on the client (on blur and submit) and again in the `placeOrder` server action (`app/actions.ts`).
- **Pricing**: the client only sends product id, size and quantity. The server loads prices from the database, checks sizes, applies promo codes and computes shipping (`lib/pricing.ts`). Client totals are display-only.
- **SEO**: per-page metadata, Open Graph, `sitemap.xml`, `robots.txt`, Product and Article JSON-LD.
- **Admin auth**: an httpOnly cookie holding a hash of `ADMIN_PASSWORD`. Checked in the admin layout and in every admin server action.

## Known limits

- Single shared admin password, no per-user accounts or login rate limiting. Put the admin behind HTTPS and a strong password.
- No stock tracking.
- No transactional emails (the confirmation page tells customers to expect a call).
