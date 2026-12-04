import { PageHeader } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/admin";
import { ProductForm } from "@/components/admin-forms";

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New product" back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm />
    </>
  );
}
