import { PageHeader } from "@/components/admin-ui";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ArticleForm } from "@/components/admin-forms";

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const article = await db.article.findUnique({ where: { id: (await params).id } });
  if (!article) notFound();
  return (
    <>
      <PageHeader title={`Edit ${article.title}`} back={{ href: "/admin/articles", label: "Journal" }} />
      <ArticleForm article={article} />
    </>
  );
}
