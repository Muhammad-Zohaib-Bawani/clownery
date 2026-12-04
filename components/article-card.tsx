import Link from "next/link";
import type { Article } from "@prisma/client";

export const formatDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/journal/${a.slug}`} className="group block h-full border-[3px] border-black">
      <img src={a.coverImage} alt="" loading="lazy" className="aspect-[3/2] w-full border-b-[3px] border-black object-cover" />
      <div className="p-4">
        <p className="text-xs font-medium tracking-tight text-neutral-600">
          <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time>
        </p>
        <h3 className="mt-2 text-xl font-normal leading-tight group-hover:underline">{a.title}</h3>
        <p className="mt-2 text-neutral-700">{a.excerpt}</p>
      </div>
    </Link>
  );
}
