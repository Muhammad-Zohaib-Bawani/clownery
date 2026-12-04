import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ArticleForm } from "@/components/admin-forms";

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const article = await db.article.findUnique({ where: { id: (await params).id } });
  if (!article) notFound();
  return (
    <div>
      <h1 className="h-section mb-6">Edit article</h1>
      <ArticleForm article={article} />
    </div>
  );
}
