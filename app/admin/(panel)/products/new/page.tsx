import { requireAdmin } from "@/lib/admin";
import { ProductForm } from "@/components/admin-forms";

export default async function NewProduct() {
  await requireAdmin();
  return (
    <div>
      <h1 className="h-section mb-6">New product</h1>
      <ProductForm />
    </div>
  );
}
