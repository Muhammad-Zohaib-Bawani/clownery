import { PrismaClient, type Product } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** "Black:#151515,Bone:#e9e4da" → [{ name, hex }] (invalid hex values are dropped) */
export const swatches = (s: string) =>
  csv(s)
    .map((c) => {
      const [name, hex] = c.split(":").map((x) => x.trim());
      return { name, hex };
    })
    .filter((c) => c.name && /^#[0-9a-fA-F]{3,8}$/.test(c.hex ?? ""));

export function productView(p: Product) {
  return { ...p, images: lines(p.images), sizes: csv(p.sizes), details: lines(p.details), colors: swatches(p.colors) };
}
export type ProductView = ReturnType<typeof productView>;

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
