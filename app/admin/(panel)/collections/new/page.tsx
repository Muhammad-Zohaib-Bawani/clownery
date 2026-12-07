import { PageHeader } from "@/components/admin-ui";
import { db, lines } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CollectionForm } from "@/components/admin-forms";

export default async function NewCollection() {
  await requireAdmin();
  const products = await db.product.findMany({ select: { id: true, name: true, images: true }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="New collection" back={{ href: "/admin/collections", label: "Collections" }} />
      <CollectionForm products={products.map((p) => ({ id: p.id, name: p.name, image: lines(p.images)[0] ?? "" }))} />
    </>
  );
}
