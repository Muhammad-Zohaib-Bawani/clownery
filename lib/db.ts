import { PrismaClient, type Product } from "@prisma/client";
import { colorways } from "./colorways";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export { colorways, type Colorway } from "./colorways";

export function productView(p: Product) {
  return { ...p, images: lines(p.images), sizes: csv(p.sizes), details: lines(p.details), colorways: colorways(p), colors: colorways(p).map(({ name, hex }) => ({ name, hex })) };
}

/** Minimal, serialisable shape for product cards (safe to pass to client components). */
export function cardView(p: Product) {
  const v = productView(p);
  return {
    id: v.id,
    slug: v.slug,
    name: v.name,
    price: v.price,
    compareAtPrice: v.compareAtPrice && v.compareAtPrice > v.price ? v.compareAtPrice : null,
    images: v.images.slice(0, 2),
    colors: v.colors,
  };
}
export type CardProduct = ReturnType<typeof cardView>;

/** Collections for store navigation, in admin-set order. */
export const navCollections = () => db.collection.findMany({ select: { slug: true, name: true }, orderBy: [{ position: "asc" }, { name: "asc" }] });
export type NavCollection = Awaited<ReturnType<typeof navCollections>>[number];
