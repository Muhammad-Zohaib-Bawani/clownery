import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ArticleCard } from "@/components/article-card";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = {
  title: "Journal: Style Tips, Care Guides and Stories",
  description: "Styling tips, product care guides, gift ideas and behind-the-scenes stories from Clownery.",
  alternates: { canonical: "/journal" },
};

export default async function Journal() {
  const [first, ...rest] = await db.article.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <div className="pb-4">
      <PageHero crumbs={[{ label: "Journal" }]} title="Journal">
        <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">Notes on style, care and the serious business of not being serious.</p>
      </PageHero>
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        {!first ? (
          <div className="soft mx-auto max-w-xl p-10 text-center">
            <p className="font-display text-xl font-extrabold uppercase text-ink">No stories yet</p>
            <p className="mt-2 text-muted">Check back soon.</p>
          </div>
        ) : (
          <>
            <ArticleCard a={first} large />
            {rest.length > 0 && (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-[15px]">
                {rest.map((a) => <li key={a.slug}><ArticleCard a={a} /></li>)}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
