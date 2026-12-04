import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { SITE } from "@/lib/config";
import { formatDate } from "@/components/article-card";

type Params = { params: Promise<{ slug: string }> };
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
  const more = await db.article.findMany({ where: { NOT: { id: a.id } }, orderBy: { publishedAt: "desc" }, take: 3, select: { slug: true, title: true } });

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
    <article className="py-10 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="container-x max-w-4xl">
        <Link href="/journal" className="text-sm font-normal tracking-tight hover:underline">← Journal</Link>
        <h1 className="mt-4 text-4xl font-normal leading-none tracking-tight sm:text-6xl">{a.title}</h1>
        <p className="mt-4 text-sm font-medium tracking-tight text-neutral-600">
          By {a.author} · <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time>
        </p>
      </header>
      <div className="container-x mt-10 max-w-5xl">
        <img src={a.coverImage} alt="" className="aspect-[3/2] w-full border-[3px] border-black object-cover" />
      </div>
      <div className="container-x mt-10 max-w-3xl">
        <p className="mb-8 text-2xl font-medium leading-snug">{a.excerpt}</p>
        <Body text={a.body} />
      </div>
      {more.length > 0 && (
        <aside className="container-x mt-16 max-w-3xl border-t-[3px] border-black pt-8">
          <h2 className="mb-4 text-xl font-normal">Keep reading</h2>
          <ul className="space-y-2">
            {more.map((m) => (
              <li key={m.slug}><Link href={`/journal/${m.slug}`} className="text-lg font-medium underline underline-offset-4">{m.title}</Link></li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
