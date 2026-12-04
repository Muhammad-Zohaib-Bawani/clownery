import { requireAdmin } from "@/lib/admin";
import { ArticleForm } from "@/components/admin-forms";

export default async function NewArticle() {
  await requireAdmin();
  return (
    <div>
      <h1 className="h-section mb-6">New article</h1>
      <ArticleForm />
    </div>
  );
}
