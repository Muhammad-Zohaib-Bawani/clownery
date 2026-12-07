import Link from "next/link";
import { db, lines } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/config";
import { deleteProduct } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";
import { Empty, PageHeader, SearchBox, td, th } from "@/components/admin-ui";
import { PlusIcon } from "@/components/icons";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; collection?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const collections = await db.collection.findMany({ select: { slug: true, name: true }, orderBy: [{ position: "asc" }, { name: "asc" }] });
  const collection = collections.find((c) => c.slug === sp.collection)?.slug;
  const products = await db.product.findMany({
    where: { ...(collection && { collections: { some: { slug: collection } } }), ...(q && { name: { contains: q, mode: "insensitive" } }) },
    include: { collections: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <PageHeader title="Products" sub={`${products.length} ${products.length === 1 ? "product" : "products"}`}>
        <SearchBox placeholder="Search products" q={q} keep={{ collection }} />
        <Link href="/admin/products/new" className="btn h-10 px-4 text-sm"><PlusIcon className="h-4 w-4" /> New product</Link>
      </PageHeader>

      {collections.length > 0 && (
        <nav aria-label="Filter by collection" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {[{ slug: undefined, name: "All" }, ...collections].map((c) => (
            <Link key={c.slug ?? "all"} href={{ pathname: "/admin/products", query: { ...(c.slug && { collection: c.slug }), ...(q && { q }) } }} aria-current={c.slug === collection ? "page" : undefined} className="chip h-9 px-4">
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {products.length === 0 ? (
        <Empty action={<Link href="/admin/products/new" className="btn h-10 px-4 text-sm">Add a product</Link>}>{q || collection ? "No products match this filter." : "No products yet."}</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)]">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line bg-bone/60">
              <tr><th className={th}>Product</th><th className={th}>Collections</th><th className={th}>Price</th><th className={th}>Sizes</th><th className={`${th} text-right`}>Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-bone/50">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <img src={lines(p.images)[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-card object-contain p-1" />
                      <div>
                        <Link href={`/admin/products/${p.id}`} className="font-semibold text-ink hover:underline">{p.name}</Link>
                        <div className="mt-1 flex gap-1.5 empty:hidden">
                          {p.featured && <span className="rounded-full bg-sky/60 px-2 py-0.5 text-[11px] font-semibold text-brand-dark">Featured</span>}
                          {p.compareAtPrice && p.compareAtPrice > p.price && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-sale">Sale</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} text-muted`}>{p.collections.map((c) => c.name).join(", ") || "—"}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    <span className="font-semibold">{formatPrice(p.price)}</span>
                    {p.compareAtPrice && p.compareAtPrice > p.price && <s className="ml-2 text-xs text-muted">{formatPrice(p.compareAtPrice)}</s>}
                  </td>
                  <td className={`${td} text-muted`}>{p.sizes.replaceAll(",", ", ")}</td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/products/${p.id}`} className="rounded-lg px-3 py-1.5 font-medium hover:bg-bone">Edit</Link>
                      <a href={`/product/${p.slug}`} target="_blank" rel="noopener" className="rounded-lg px-3 py-1.5 font-medium hover:bg-bone">View</a>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton message={`Delete ${p.name}? This cannot be undone.`}>Delete</ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
