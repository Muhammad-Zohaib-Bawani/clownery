import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ArticleCard } from "@/components/article-card";

export const metadata: Metadata = {
  title: "Journal: Style Tips, Care Guides and Stories",
  description: "Styling tips, product care guides, gift ideas and behind-the-scenes stories from Clownery.",
  alternates: { canonical: "/journal" },
};

export default async function Journal() {
  const articles = await db.article.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="h-display">Journal</h1>
      <p className="mt-4 max-w-xl text-lg text-neutral-700">Notes on style, care and the serious business of not being serious.</p>
      {articles.length === 0 ? (
        <p className="mt-12 border-[3px] border-dashed border-black p-12 text-center text-xl font-normal">No articles yet. Check back soon.</p>
      ) : (
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {articles.map((a) => <li key={a.id}><ArticleCard a={a} /></li>)}
        </ul>
      )}
    </div>
  );
}
