import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { SITE } from "@/lib/config";
import { ArticleCard, formatDate } from "@/components/article-card";
import { PageHero, panel } from "@/components/page-hero";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => db.article.findMany({ select: { slug: true } });
const getArticle = cache((slug: string) => db.article.findUnique({ where: { slug } }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return { title: "Article not found" };
  return {
    title: { absolute: a.metaTitle },
    description: a.metaDescription,
    alternates: { canonical: `/journal/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.metaTitle,
      description: a.metaDescription,
      url: `/journal/${a.slug}`,
      publishedTime: a.publishedAt.toISOString(),
      authors: [a.author],
    },
  };
}

// Tiny renderer: blank line = new paragraph, "## " = heading. Plain text only, so no HTML injection.
function Body({ text }: { text: string }) {
  return (
    <div className="prose-c">
      {text.split(/\n\s*\n/).map((block, i) => {
        const [first, ...rest] = block.trim().split("\n");
        if (first.startsWith("## "))
          return (
            <div key={i}>
              <h2>{first.slice(3)}</h2>
              {rest.length > 0 && <p>{rest.join(" ")}</p>}
            </div>
          );
        return <p key={i}>{block.trim().replace(/\n/g, " ")}</p>;
      })}
    </div>
  );
}

export default async function ArticlePage({ params }: Params) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const more = await db.article.findMany({ where: { NOT: { id: a.id } }, orderBy: { publishedAt: "desc" }, take: 3, select: { slug: true, title: true, excerpt: true, coverImage: true, publishedAt: true } });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.metaDescription,
    image: SITE.url + a.coverImage,
    datePublished: a.publishedAt.toISOString(),
    dateModified: a.updatedAt.toISOString(),
    author: { "@type": "Person", name: a.author },
    publisher: { "@type": "Organization", name: SITE.name },
    mainEntityOfPage: `${SITE.url}/journal/${a.slug}`,
  };

  return (
    <article className="pb-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero crumbs={[{ href: "/journal", label: "Journal" }, { label: a.title }]} title={<span className="block max-w-4xl text-[26px] leading-[0.95] sm:text-[44px]">{a.title}</span>}>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-muted sm:text-sm">
          <span className="rounded-full bg-white/80 px-3 py-1 font-semibold text-brand-dark">{a.author}</span>
          <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time>
        </p>
      </PageHero>
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-card bg-card p-3">
          <img src={a.coverImage} alt="" className="aspect-[3/2] w-full rounded-2xl object-cover" />
        </div>
        <div className={`${panel} mx-auto -mt-10 max-w-3xl sm:-mt-16 relative`}>
          <p className="mb-8 border-l-4 border-brand pl-4 text-lg font-medium leading-snug text-ink sm:text-xl">{a.excerpt}</p>
          <Body text={a.body} />
        </div>
      </div>
      {more.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1280px] px-4 sm:mt-24 sm:px-[45px]" aria-labelledby="more-h">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
            <h2 id="more-h" className="h-section text-ink">Keep reading</h2>
            <Link href="/journal" className="text-sm font-semibold text-brand-dark underline-offset-4 hover:underline">All stories</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-[15px]">
            {more.map((m) => <li key={m.slug}><ArticleCard a={m} /></li>)}
          </ul>
        </section>
      )}
    </article>
  );
}
