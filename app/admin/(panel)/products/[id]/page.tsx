import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ProductForm } from "@/components/admin-forms";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const product = await db.product.findUnique({ where: { id: (await params).id } });
  if (!product) notFound();
  return (
    <div>
      <h1 className="h-section mb-6">Edit {product.name}</h1>
      <ProductForm product={product} />
    </div>
  );
}
