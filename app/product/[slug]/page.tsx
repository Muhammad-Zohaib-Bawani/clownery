import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CATEGORIES, CURRENCY, SITE, formatPrice } from "@/lib/config";
import { cardView, db, productView } from "@/lib/db";
import { ProductGrid } from "@/components/product-card";
import { BuyBox, Gallery } from "@/components/product-client";

type Params = { params: Promise<{ slug: string }> };

const getProduct = cache(async (slug: string) => {
  const p = await db.product.findUnique({ where: { slug } });
  return p && productView(p);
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
  const related = await db.product.findMany({ where: { category: p.category, NOT: { id: p.id } }, take: 4, orderBy: { createdAt: "desc" } });
  const cat = CATEGORIES.find((c) => c.slug === p.category);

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

  return (
    <div className="container-x py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm font-medium tracking-tight">
        <Link href="/shop" className="hover:underline">Shop</Link>
        {cat && <> / <Link href={`/shop?category=${cat.slug}`} className="hover:underline">{cat.name}</Link></>}
      </nav>

      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <Gallery images={p.images} name={p.name} />
        <div>
          <h1 className="text-4xl font-normal leading-none tracking-tight sm:text-6xl">{p.name}</h1>
          <p className="mt-4 text-2xl font-medium">{formatPrice(p.price)}</p>
          <p className="mt-1 text-sm text-neutral-600">Cash on Delivery. Easy 7-day exchange.</p>
          <p className="mt-6 text-lg leading-relaxed text-neutral-800">{p.description}</p>
          <div className="mt-8">
            <BuyBox product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] ?? "", sizes: p.sizes }} />
          </div>
          {p.details.length > 0 && (
            <details className="mt-8 border-y-[3px] border-black" open>
              <summary className="cursor-pointer py-4 font-normal tracking-tight">Details</summary>
              <ul className="list-inside list-disc space-y-1 pb-4 text-neutral-800">
                {p.details.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </details>
          )}
          <details className="border-b-[3px] border-black">
            <summary className="cursor-pointer py-4 font-normal tracking-tight">Delivery &amp; exchanges</summary>
            <p className="pb-4 text-neutral-800">
              Delivered in 2 to 5 working days. Pay in cash on delivery. Exchange any unworn item within 7 days.{" "}
              <Link href="/shipping-returns" className="underline">Read the full policy</Link>.
            </p>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="h-section mb-8">You might also like</h2>
          <ProductGrid products={related.map(cardView)} />
        </section>
      )}
    </div>
  );
}
