import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { deleteArticle } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";

export default async function AdminArticles() {
  await requireAdmin();
  const articles = await db.article.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="h-section">Articles</h1>
        <Link href="/admin/articles/new" className="btn">New article</Link>
      </div>
      {articles.length === 0 ? (
        <p className="border-[3px] border-dashed border-black p-10 text-center font-normal">No articles yet.</p>
      ) : (
        <ul className="divide-y-2 divide-neutral-200 border-[3px] border-black">
          {articles.map((a) => (
            <li key={a.id} className="flex items-center gap-4 p-3">
              <div className="flex-1">
                <p className="font-normal">{a.title}</p>
                <p className="text-sm text-neutral-600">{a.publishedAt.toLocaleDateString("en-GB")} · /journal/{a.slug}</p>
              </div>
              <Link href={`/admin/articles/${a.id}`} className="font-medium underline underline-offset-4">Edit</Link>
              <form action={deleteArticle}>
                <input type="hidden" name="id" value={a.id} />
                <ConfirmButton message={`Delete "${a.title}"?`}>Delete</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
