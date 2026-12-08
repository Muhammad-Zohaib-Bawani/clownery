import Link from "next/link";
import type { Article } from "@prisma/client";

export const formatDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function ArticleCard({ a, large = false }: { a: Pick<Article, "slug" | "title" | "excerpt" | "coverImage" | "publishedAt">; large?: boolean }) {
  return (
    <Link
      href={`/journal/${a.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-card bg-card p-3 text-navy transition-[transform,box-shadow] duration-300 ease-(--ease-soft) hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_rgba(64,87,147,0.45)] ${large ? "lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-4" : ""}`}
    >
      <div className="overflow-hidden rounded-2xl">
        <img src={a.coverImage} alt="" loading={large ? "eager" : "lazy"} className="aspect-[3/2] w-full object-cover transition-transform duration-500 ease-(--ease-soft) group-hover:scale-[1.04]" />
      </div>
      <div className={`flex flex-1 flex-col px-2 pb-2 pt-4 ${large ? "lg:p-6" : ""}`}>
        <time dateTime={a.publishedAt.toISOString()} className="w-fit rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-brand-dark">{formatDate(a.publishedAt)}</time>
        <h3 className={`mt-3 font-display font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-ink ${large ? "text-xl sm:text-3xl" : "text-base sm:text-lg"}`}>{a.title}</h3>
        <p className={`mt-2 text-sm leading-relaxed text-ink/75 ${large ? "sm:text-base" : "line-clamp-3"}`}>{a.excerpt}</p>
        <span className="mt-auto pt-4 text-sm font-semibold text-brand-dark">Read more <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span></span>
      </div>
    </Link>
  );
}
