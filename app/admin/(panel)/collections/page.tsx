import Link from "next/link";
import { db, lines } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { deleteCollection } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";
import { Empty, PageHeader, td, th } from "@/components/admin-ui";
import { PlusIcon } from "@/components/icons";

export default async function AdminCollections() {
  await requireAdmin();
  const collections = await db.collection.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } }, products: { select: { images: true }, take: 3, orderBy: { createdAt: "desc" } } },
  });

  return (
    <>
      <PageHeader title="Collections" sub="Shown in the store's Collections menu and as filters on the shop page.">
        <Link href="/admin/collections/new" className="btn h-10 px-4 text-sm"><PlusIcon className="h-4 w-4" /> New collection</Link>
      </PageHeader>

      {collections.length === 0 ? (
        <Empty action={<Link href="/admin/collections/new" className="btn h-10 px-4 text-sm">Create a collection</Link>}>No collections yet. The store menu shows only “Shop all” until you add one.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)]">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-bone/60">
              <tr><th className={th}>Collection</th><th className={th}>Products</th><th className={th}>Order</th><th className={`${th} text-right`}>Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {collections.map((c) => (
                <tr key={c.id} className="hover:bg-bone/50">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <div className="flex shrink-0 -space-x-4">
                        {c.products.length ? c.products.map((p, i) => (
                          <img key={i} src={lines(p.images)[0]} alt="" className="h-12 w-12 rounded-xl bg-card object-contain p-0.5 ring-2 ring-white" />
                        )) : <span className="h-12 w-12 rounded-xl bg-bone" />}
                      </div>
                      <div>
                        <Link href={`/admin/collections/${c.id}`} className="font-semibold text-ink hover:underline">{c.name}</Link>
                        <p className="text-xs text-muted">/shop?collection={c.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} text-muted`}>{c._count.products}</td>
                  <td className={`${td} text-muted`}>{c.position}</td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/collections/${c.id}`} className="rounded-lg px-3 py-1.5 font-medium hover:bg-bone">Edit</Link>
                      <a href={`/shop?collection=${c.slug}`} target="_blank" rel="noopener" className="rounded-lg px-3 py-1.5 font-medium hover:bg-bone">View</a>
                      <form action={deleteCollection}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton message={`Delete the ${c.name} collection? Its products are kept.`}>Delete</ConfirmButton>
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
