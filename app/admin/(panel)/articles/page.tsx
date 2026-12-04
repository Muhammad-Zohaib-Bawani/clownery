import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { deleteArticle } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";
import { Empty, PageHeader } from "@/components/admin-ui";
import { PlusIcon } from "@/components/icons";

export default async function AdminArticles() {
  await requireAdmin();
  const articles = await db.article.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <>
      <PageHeader title="Journal" sub="Articles shown on /journal">
        <Link href="/admin/articles/new" className="btn h-10 px-4 text-sm"><PlusIcon className="h-4 w-4" /> New article</Link>
      </PageHeader>
      {articles.length === 0 ? (
        <Empty>No articles yet.</Empty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {articles.map((a) => (
            <li key={a.id} className="flex gap-4 rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)]">
              <img src={a.coverImage} alt="" className="h-24 w-24 shrink-0 rounded-xl bg-bone object-cover" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/admin/articles/${a.id}`} className="line-clamp-2 font-semibold text-ink hover:underline">{a.title}</Link>
                <p className="mt-1 text-xs text-muted">{a.publishedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {a.author}</p>
                <div className="mt-auto flex gap-1 pt-2 text-sm">
                  <Link href={`/admin/articles/${a.id}`} className="rounded-lg px-2.5 py-1 font-medium hover:bg-bone">Edit</Link>
                  <a href={`/journal/${a.slug}`} target="_blank" rel="noopener" className="rounded-lg px-2.5 py-1 font-medium hover:bg-bone">View</a>
                  <form action={deleteArticle}>
                    <input type="hidden" name="id" value={a.id} />
                    <ConfirmButton message={`Delete "${a.title}"?`}>Delete</ConfirmButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
