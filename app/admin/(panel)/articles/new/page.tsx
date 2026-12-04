import { PageHeader } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/admin";
import { ArticleForm } from "@/components/admin-forms";

export default async function NewArticle() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New article" back={{ href: "/admin/articles", label: "Journal" }} />
      <ArticleForm />
    </>
  );
}
