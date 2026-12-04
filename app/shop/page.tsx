import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { CATEGORIES, PAGE_SIZE } from "@/lib/config";
import { cardView, db } from "@/lib/db";
import { ProductGrid } from "@/components/product-card";

type SP = { category?: string; q?: string; sort?: string; page?: string; sale?: string };

const SORTS = {
  newest: { label: "Newest", orderBy: { createdAt: "desc" } },
  "price-asc": { label: "Price: low to high", orderBy: { price: "asc" } },
  "price-desc": { label: "Price: high to low", orderBy: { price: "desc" } },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput }>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 100);

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const slug = one((await searchParams).category);
  const cat = CATEGORIES.find((c) => c.slug === slug);
  return {
    title: cat ? `Shop ${cat.name}` : "Shop all",
    description: cat ? `${cat.name}: ${cat.blurb} Black and white essentials from Clownery.` : "Shop every Clownery tee, hoodie, accessory and home piece. Cash on Delivery nationwide.",
    alternates: { canonical: cat ? `/shop?category=${cat.slug}` : "/shop" },
  };
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const category = CATEGORIES.find((c) => c.slug === one(sp.category))?.slug;
  const sale = one(sp.sale) === "1";
  const q = one(sp.q)?.trim() ?? "";
  const rawSort = one(sp.sort) ?? "";
  const sortKey = (Object.hasOwn(SORTS, rawSort) ? rawSort : "newest") as keyof typeof SORTS;
  const page = Math.max(1, parseInt(one(sp.page) ?? "1", 10) || 1);

  const where: Prisma.ProductWhereInput = {
    ...(category && { category }),
    ...(sale && { compareAtPrice: { not: null } }),
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
  };
  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({ where, orderBy: SORTS[sortKey].orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (o: Partial<Record<keyof SP, string | undefined>>) => {
    const p = new URLSearchParams();
    const merged = { category, sale: sale ? "1" : undefined, q: q || undefined, sort: sortKey === "newest" ? undefined : sortKey, ...o };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const title = sale ? "Sale" : category ? CATEGORIES.find((c) => c.slug === category)!.name : "Shop all";

  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="h-display">{title}</h1>

      <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
        {[{ slug: undefined, name: "All" }, ...CATEGORIES].map((c) => {
          const active = c.slug === category;
          return (
            <Link
              key={c.name}
              href={href({ category: c.slug, page: undefined })}
              aria-current={active ? "page" : undefined}
              className={`border-[3px] border-black px-4 py-2 text-sm font-normal tracking-tight ${active ? "bg-black text-white" : "hover:bg-black hover:text-white"}`}
            >
              {c.name}
            </Link>
          );
        })}
      </nav>

      <form action="/shop" className="mt-6 flex flex-col gap-3 border-y-[3px] border-black py-4 sm:flex-row sm:items-end" role="search">
        {category && <input type="hidden" name="category" value={category} />}
        {sale && <input type="hidden" name="sale" value="1" />}
        <div className="flex-1">
          <label htmlFor="q" className="label">Search</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Hoodie, mug, honk…" className="input" maxLength={100} />
        </div>
        <div>
          <label htmlFor="sort" className="label">Sort by</label>
          <select id="sort" name="sort" defaultValue={sortKey} className="input">
            {Object.entries(SORTS).map(([k, s]) => (
              <option key={k} value={k}>{s.label}</option>
            ))}
          </select>
        </div>
        <button className="btn">Apply</button>
      </form>

      <p className="my-6 text-sm font-medium tracking-tight" aria-live="polite">
        {total} {total === 1 ? "product" : "products"}{q && <> for “{q}”</>}
      </p>

      {products.length === 0 ? (
        <div className="border-[3px] border-dashed border-black p-12 text-center">
          <p className="text-2xl font-normal">No clowns found.</p>
          <p className="mt-2 text-neutral-700">Try a different search or category.</p>
          <Link href="/shop" className="btn mt-6">Clear filters</Link>
        </div>
      ) : (
        <ProductGrid products={products.map(cardView)} />
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
          {page > 1 && <Link className="btn-outline px-4" href={href({ page: String(page - 1) })} rel="prev">← Prev</Link>}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href({ page: n === 1 ? undefined : String(n) })}
              aria-current={n === page ? "page" : undefined}
              className={`border-[3px] border-black px-4 py-3 font-normal ${n === page ? "bg-black text-white" : "hover:bg-black hover:text-white"}`}
            >
              {n}
            </Link>
          ))}
          {page < pages && <Link className="btn-outline px-4" href={href({ page: String(page + 1) })} rel="next">Next →</Link>}
        </nav>
      )}
    </div>
  );
}
