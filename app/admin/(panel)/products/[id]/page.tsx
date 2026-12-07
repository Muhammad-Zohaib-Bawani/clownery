import { PageHeader } from "@/components/admin-ui";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ProductForm } from "@/components/admin-forms";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [product, collections] = await Promise.all([
    db.product.findUnique({ where: { id: (await params).id }, include: { collections: { select: { id: true } } } }),
    db.collection.findMany({ select: { id: true, name: true }, orderBy: [{ position: "asc" }, { name: "asc" }] }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHeader title={`Edit ${product.name}`} back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm product={product} collections={collections} />
    </>
  );
}
