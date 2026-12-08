import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CURRENCY, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, SITE, formatPrice } from "@/lib/config";
import { cardView, db, productView } from "@/lib/db";
import { ProductGrid, discount } from "@/components/product-card";
import { BuyBox, Gallery } from "@/components/product-client";

type Params = { params: Promise<{ slug: string }> };

// Prerender every product at build; new ones render on first visit, then cache. Admin saves call revalidatePath.
export const generateStaticParams = () => db.product.findMany({ select: { slug: true } });

const getProduct = cache(async (slug: string) => {
  const p = await db.product.findUnique({ where: { slug }, include: { collections: { select: { id: true, slug: true, name: true }, orderBy: { position: "asc" } } } });
  return p && { ...productView(p), collections: p.collections };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 160),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.description.slice(0, 160), url: `/product/${p.slug}` },
  };
}

export default async function ProductPage({ params }: Params) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const cat = p.collections[0];
  // Same collection first; products in no collection fall back to the newest.
  const related = await db.product.findMany({
    where: { NOT: { id: p.id }, ...(p.collections.length && { collections: { some: { id: { in: p.collections.map((c) => c.id) } } } }) },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: p.slug,
    image: p.images.map((i) => SITE.url + i),
    category: cat?.name,
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/product/${p.slug}`,
      priceCurrency: CURRENCY.code,
      price: p.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const off = discount(p.price, p.compareAtPrice);
  const perks = [
    ["Cash on Delivery", "Pay when it arrives"],
    ["2–5 day delivery", `Free over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`],
    ["7-day exchange", "Wrong size? Swap it"],
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-6 pt-6 sm:px-[45px] sm:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-muted sm:mb-8">
        <Link href="/" className="hover:text-ink">Home</Link> <span aria-hidden>/</span>{" "}
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        {cat && <> <span aria-hidden>/</span> <Link href={`/shop?collection=${cat.slug}`} className="hover:text-ink">{cat.name}</Link></>}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <Gallery images={p.images} name={p.name} badge={off ? `−${off}%` : undefined} />

        <div className="lg:py-2">
          {cat && <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-dark">{cat.name}</p>}
          <h1 className="mt-2 font-display text-[28px] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-[40px]">{p.name}</h1>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p className={`font-card text-3xl font-black leading-none sm:text-4xl ${off ? "text-sale" : "text-navy"}`}>
              {off > 0 && <span className="sr-only">Sale price </span>}{formatPrice(p.price)}
            </p>
            {off > 0 && (
              <>
                <s className="text-lg font-medium text-muted"><span className="sr-only">Original price </span>{formatPrice(p.compareAtPrice!)}</s>
                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-sale">Save {formatPrice(p.compareAtPrice! - p.price)}</span>
              </>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">Price includes tax. Shipping calculated at checkout.</p>

          <p className="mt-6 text-[15px] leading-relaxed text-ink/80">{p.description}</p>

          {p.colors.length > 0 && (
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <span className="font-semibold text-ink">Colours:</span>
              {p.colors.map((c) => (
                <span key={c.name} className="inline-flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} aria-hidden /> {c.name}
                </span>
              ))}
            </p>
          )}

          <div className="mt-7">
            <BuyBox product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] ?? "", sizes: p.sizes }} />
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-2">
            {perks.map(([t, d]) => (
              <li key={t} className="soft px-3 py-3 text-center">
                <p className="text-xs font-semibold text-ink sm:text-[13px]">{t}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{d}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 divide-y divide-line border-y border-line">
            {p.details.length > 0 && (
              <details className="disclosure" open>
                <summary>Product details</summary>
                <ul className="space-y-2 pb-5 text-sm text-ink/80">
                  {p.details.map((d) => (
                    <li key={d} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />{d}</li>
                  ))}
                </ul>
              </details>
            )}
            <details className="disclosure">
              <summary>Delivery &amp; exchanges</summary>
              <div className="space-y-2 pb-5 text-sm leading-relaxed text-ink/80">
                <p>Delivered nationwide in 2 to 5 working days. Pay in cash when it arrives. Delivery is free on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}, otherwise {formatPrice(SHIPPING_FEE)}.</p>
                <p>Exchange any unworn item within 7 days. <Link href="/shipping-returns" className="font-medium text-brand-dark underline underline-offset-4">Read the full policy</Link>.</p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24" aria-labelledby="related-h">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
            <h2 id="related-h" className="h-section text-ink">You might also like</h2>
            {cat && <Link href={`/shop?collection=${cat.slug}`} className="text-sm font-semibold text-brand-dark underline-offset-4 hover:underline">View all</Link>}
          </div>
          <ProductGrid products={related.map(cardView)} />
        </section>
      )}
    </div>
  );
}
