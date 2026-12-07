import { PageHeader } from "@/components/admin-ui";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ProductForm } from "@/components/admin-forms";

export default async function NewProduct() {
  await requireAdmin();
  const collections = await db.collection.findMany({ select: { id: true, name: true }, orderBy: [{ position: "asc" }, { name: "asc" }] });
  return (
    <>
      <PageHeader title="New product" back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm collections={collections} />
    </>
  );
}
