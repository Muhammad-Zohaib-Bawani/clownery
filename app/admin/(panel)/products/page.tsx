import Link from "next/link";
import { db, lines } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/config";
import { deleteProduct } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";

export default async function AdminProducts() {
  await requireAdmin();
  const products = await db.product.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="h-section">Products</h1>
        <Link href="/admin/products/new" className="btn">New product</Link>
      </div>
      {products.length === 0 ? (
        <p className="border-[3px] border-dashed border-black p-10 text-center font-normal">No products yet.</p>
      ) : (
        <ul className="divide-y-2 divide-neutral-200 border-[3px] border-black">
          {products.map((p) => (
            <li key={p.id} className="flex items-center gap-4 p-3">
              <img src={lines(p.images)[0]} alt="" className="h-14 w-14 border-2 border-black object-cover" />
              <div className="flex-1">
                <p className="font-normal">{p.name} {p.featured && <span className="ml-2 border-2 border-black px-1 text-xs">Featured</span>}</p>
                <p className="text-sm text-neutral-600">{p.category} · {formatPrice(p.price)} · /product/{p.slug}</p>
              </div>
              <Link href={`/admin/products/${p.id}`} className="font-medium underline underline-offset-4">Edit</Link>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton message={`Delete ${p.name}? This cannot be undone.`}>Delete</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
