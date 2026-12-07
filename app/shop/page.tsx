import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { PAGE_SIZE } from "@/lib/config";
import { cardView, db } from "@/lib/db";
import { ProductGrid } from "@/components/product-card";
import { AutoSubmitSelect } from "@/components/auto-submit";

type SP = { collection?: string; q?: string; sort?: string; page?: string; sale?: string };

const SORTS = {
  newest: { label: "Newest", orderBy: { createdAt: "desc" } },
  "price-asc": { label: "Price: low to high", orderBy: { price: "asc" } },
  "price-desc": { label: "Price: high to low", orderBy: { price: "desc" } },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput }>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 100);

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  if (one(sp.sale) === "1") return { title: "Sale", description: "Clownery tees, hoodies and more on sale. Cash on Delivery nationwide.", alternates: { canonical: "/shop?sale=1" } };
  const slug = one(sp.collection);
  const col = slug ? await db.collection.findUnique({ where: { slug } }) : null;
  return {
    title: col ? `Shop ${col.name}` : "Shop all",
    description: col?.description || (col ? `${col.name} from Clownery. Cash on Delivery nationwide.` : "Shop every Clownery tee, hoodie, accessory and home piece. Cash on Delivery nationwide."),
    alternates: { canonical: col ? `/shop?collection=${col.slug}` : "/shop" },
  };
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const collections = await db.collection.findMany({ select: { slug: true, name: true, description: true }, orderBy: [{ position: "asc" }, { name: "asc" }] });
  const current = collections.find((c) => c.slug === one(sp.collection));
  const collection = current?.slug;
  const sale = one(sp.sale) === "1";
  const q = one(sp.q)?.trim() ?? "";
  const rawSort = one(sp.sort) ?? "";
  const sortKey = (Object.hasOwn(SORTS, rawSort) ? rawSort : "newest") as keyof typeof SORTS;
  const page = Math.max(1, parseInt(one(sp.page) ?? "1", 10) || 1);

  const where: Prisma.ProductWhereInput = {
    ...(collection && { collections: { some: { slug: collection } } }),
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
    const merged = { collection, sale: sale ? "1" : undefined, q: q || undefined, sort: sortKey === "newest" ? undefined : sortKey, ...o };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const title = sale ? "Sale" : current ? current.name : "Shop all";

  return (
    <div className="pb-4">
      {/* Page header: same light gradient as the home hero */}
      <header className="bg-gradient-to-b from-white to-sky/50">
        <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 sm:px-[45px] sm:pb-10 sm:pt-12">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted">
            <Link href="/" className="hover:text-ink">Home</Link> <span aria-hidden>/</span>{" "}
            {title === "Shop all" ? <span className="text-ink">Shop</span> : <><Link href="/shop" className="hover:text-ink">Shop</Link> <span aria-hidden>/</span> <span className="text-ink">{title}</span></>}
          </nav>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink sm:text-5xl">
            {title}
            {sale && <span className="ml-3 align-middle font-sans text-sm font-semibold normal-case tracking-normal text-sale">Up to 50% off</span>}
          </h1>
          {current?.description && !sale && <p className="mt-3 max-w-xl text-sm text-ink/80">{current.description}</p>}
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            {total} {total === 1 ? "product" : "products"}{q && <> for “{q}”</>}
          </p>
        </div>
      </header>

      {/* Sticky frosted filter bar */}
      <div className="sticky top-(--header-h) z-30 sm:top-[117px]">
        <div className="mx-auto max-w-[1280px] px-4 pt-3 sm:px-[45px]">
          <div className="glass flex flex-col gap-3 rounded-2xl p-2.5 lg:flex-row lg:items-center">
            <nav aria-label="Collections" className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,#000_92%,transparent)] lg:pr-8">
              <Link href={href({ collection: undefined, sale: undefined, page: undefined })} aria-current={!sale && !collection ? "page" : undefined} className="chip h-9 px-4">
                All
              </Link>
              <Link href={sale ? href({ sale: undefined, page: undefined }) : href({ sale: "1", page: undefined })} aria-pressed={sale} className="chip h-9 px-4 text-sale aria-pressed:text-white">
                Sale
              </Link>
              {collections.map((c) => (
                <Link key={c.slug} href={href({ collection: c.slug, page: undefined })} aria-current={!sale && c.slug === collection ? "page" : undefined} className="chip h-9 px-4">
                  {c.name}
                </Link>
              ))}
            </nav>
            <form action="/shop" role="search" className="flex gap-2">
              {collection && <input type="hidden" name="collection" value={collection} />}
              {sale && <input type="hidden" name="sale" value="1" />}
              <label htmlFor="q" className="sr-only">Search products</label>
              <input id="q" name="q" type="search" defaultValue={q} placeholder="Search…" maxLength={100} className="input h-9 min-w-0 flex-1 rounded-full border-line bg-white/80 text-sm lg:w-48" />
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <AutoSubmitSelect id="sort" name="sort" defaultValue={sortKey} className="input h-9 w-auto rounded-full border-line bg-white/80 pr-8 text-sm">
                {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
              </AutoSubmitSelect>
              <noscript><button className="chip h-9 px-4">Go</button></noscript>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        {products.length === 0 ? (
          <div className="soft mx-auto max-w-xl p-10 text-center">
            <p className="font-display text-xl font-extrabold uppercase text-ink">No clowns found</p>
            <p className="mt-2 text-muted">Try another search or collection.</p>
            <Link href="/shop" className="btn mt-6">Clear filters</Link>
          </div>
        ) : (
          <ProductGrid products={products.map(cardView)} priority={page === 1} />
        )}

        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {page > 1 && <Link className="chip h-10 px-4" href={href({ page: String(page - 1) })} rel="prev">← Prev</Link>}
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href({ page: n === 1 ? undefined : String(n) })} aria-current={n === page ? "page" : undefined} className="chip h-10 w-10 justify-center px-0">
                {n}
              </Link>
            ))}
            {page < pages && <Link className="chip h-10 px-4" href={href({ page: String(page + 1) })} rel="next">Next →</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
