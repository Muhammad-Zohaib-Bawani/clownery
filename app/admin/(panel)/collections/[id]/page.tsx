import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin-ui";
import { db, lines } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CollectionForm } from "@/components/admin-forms";

export default async function EditCollection({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [collection, products] = await Promise.all([
    db.collection.findUnique({ where: { id: (await params).id }, include: { products: { select: { id: true } } } }),
    db.product.findMany({ select: { id: true, name: true, images: true }, orderBy: { createdAt: "desc" } }),
  ]);
  if (!collection) notFound();
  return (
    <>
      <PageHeader title={`Edit ${collection.name}`} back={{ href: "/admin/collections", label: "Collections" }} />
      <CollectionForm collection={collection} products={products.map((p) => ({ id: p.id, name: p.name, image: lines(p.images)[0] ?? "" }))} />
    </>
  );
}
