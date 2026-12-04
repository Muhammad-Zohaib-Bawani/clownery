# Clownery

Pakistani streetwear store: monochrome, editorial, one red accent for sale. Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Prisma 6 + SQLite. Cash on Delivery only. No paid services.

## Setup

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run dev` creates the SQLite database (`prisma/dev.db`), applies the schema and seeds 29 products and 4 articles. The seed only inserts products that are missing (by slug), so admin edits are kept across restarts.

Production: `npm run build && npm start`.

Reset all data: stop the server, delete `prisma/dev.db`, run `npm run dev` again.

Tests: `npm test` (pricing check).

## Environment variables (`.env`)

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | Prisma connection string | `file:./dev.db` |
| `ADMIN_PASSWORD` | Password for `/admin` | `clown-admin` (**change before deploying**) |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL for sitemap, canonical, Open Graph and JSON-LD | `http://localhost:3000` |

## Admin

Go to `/admin` and log in with `ADMIN_PASSWORD`.

- `/admin/orders`: list, filter by status, view details, change status (Pending, Confirmed, Shipped, Delivered, Cancelled)
- `/admin/products`: add, edit, delete
- `/admin/articles`: add, edit, delete

## Changing things

| What | Where |
| --- | --- |
| Brand name, contact details, WhatsApp, socials | `lib/config.ts` → `SITE` |
| Rotating announcement messages | `lib/config.ts` → `SITE.announcements` |
| Red sale link (the only accent colour) | `lib/config.ts` → `SALE` (`enabled: false` hides it) |
| Currency symbol / code / decimals | `lib/config.ts` → `CURRENCY` (prices are stored as whole units) |
| Free shipping threshold, shipping fee | `lib/config.ts` → `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE` |
| Categories | `lib/config.ts` → `CATEGORIES` (card image: `public/images/categories/<slug>.svg`) |
| Home page copy, hero, banners, which tabs show | top of `app/page.tsx` (`HERO`, `CATEGORY_CARDS`, `BANNERS`, `ARRIVAL_TABS`) |
| Promo codes | `lib/promos.ts` (server only, never sent to the browser) |
| Products, sale prices, colour swatches | Admin panel (Compare-at price, Colour swatches `Name:#hex`), or `prisma/seed.mjs` |
| Colours, radius, fonts, buttons, chips | `app/globals.css` → `@theme` tokens and `@layer components` |
| Fonts | Inter (UI) and Anton (logo only), self-hosted via `@fontsource`, imported in `app/layout.tsx` |
| Default share image | `app/opengraph-image.tsx` (or drop in `app/opengraph-image.png`) |
| Favicon | `app/icon.svg` |

### Images

Placeholders live in `public/images/` (products are 3:4 portrait, 900×1200; hero and banners are wide). Image 1 is the main shot, image 2 shows on hover. To replace one, overwrite the file with the same name, or upload new files to `public/images/products/` and list their paths (one per line) in the product's **Images** field in admin. Full `https://` URLs also work. Any format the browser supports is fine (JPG, PNG, WebP, SVG).

### Moving to Postgres

In `prisma/schema.prisma` set `provider = "postgresql"`, point `DATABASE_URL` at your database, and run `npm run dev`.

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
