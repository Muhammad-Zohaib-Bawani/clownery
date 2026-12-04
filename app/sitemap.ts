import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { CATEGORIES, SITE } from "@/lib/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles] = await Promise.all([
    db.product.findMany({ select: { slug: true, updatedAt: true } }),
    db.article.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  const u = (p: string) => SITE.url + p;
  return [
    ...["", "/shop", "/journal", "/about", "/contact", "/shipping-returns", "/privacy", "/terms"].map((p) => ({ url: u(p) })),
    ...CATEGORIES.map((c) => ({ url: u(`/shop?category=${c.slug}`) })),
    ...products.map((p) => ({ url: u(`/product/${p.slug}`), lastModified: p.updatedAt })),
    ...articles.map((a) => ({ url: u(`/journal/${a.slug}`), lastModified: a.updatedAt })),
  ];
}
