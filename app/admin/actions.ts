"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { logIn, logOut, requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/config";
import { fieldErrors } from "@/lib/validation";

export type FormState = { message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!process.env.ADMIN_PASSWORD) return { message: "ADMIN_PASSWORD is not set on the server." };
  if (!(await logIn(String(form.get("password") ?? "")))) {
    await new Promise((r) => setTimeout(r, 800)); // ponytail: slows brute force; add real rate limiting if exposed publicly
    return { message: "Wrong password." };
  }
  redirect("/admin");
}

export async function logout() {
  await logOut();
  redirect("/admin/login");
}

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const status = z.enum(ORDER_STATUSES).safeParse(form.get("status"));
  const id = String(form.get("id") ?? "");
  if (!status.success || !id) return;
  await db.order.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/orders", "layout");
}

const slug = z
  .string()
  .trim()
  .min(2, "Slug is required.")
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only.");
const imagePath = z.string().regex(/^(\/|https?:\/\/)\S+$/, "Each image must be a /path or an http(s) URL.");

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  slug,
  price: z.coerce.number({ error: "Price must be a number." }).int("Use a whole number.").min(1, "Price must be above 0.").max(10_000_000),
  description: z.string().trim().min(10, "Write at least a sentence.").max(3000),
  details: z.string().trim().max(3000).default(""),
  sizes: z
    .string()
    .trim()
    .min(1, "Add at least one size, e.g. One Size.")
    .max(200)
    .transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean).join(",")),
  images: z
    .string()
    .transform((s) => s.split("\n").map((x) => x.trim()).filter(Boolean))
    .pipe(z.array(imagePath).min(1, "Add at least one image.").max(10))
    .transform((a) => a.join("\n")),
  featured: z.preprocess((v) => v === "on", z.boolean()),
  compareAtPrice: z.preprocess(
    (v) => (v === "" || v == null ? null : Number(v)),
    z.number({ error: "Compare-at price must be a number." }).int().min(1).max(10_000_000).nullable(),
  ),
  colors: z
    .string()
    .trim()
    .max(500)
    .default("")
    .refine((s) => !s || s.split(",").every((c) => /^[^:,]{1,40}:#[0-9a-fA-F]{3,8}$/.test(c.trim())), "Use Name:#hex pairs, e.g. Black:#151515,Bone:#e9e4da"),
}).refine((d) => d.compareAtPrice == null || d.compareAtPrice > d.price, { path: ["compareAtPrice"], message: "Must be higher than the price (or leave empty)." });

const collectionSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(60),
  slug,
  description: z.string().trim().max(300).default(""),
  position: z.coerce.number({ error: "Order must be a number." }).int().min(0).max(999).default(0),
});

const articleSchema = z.object({
  title: z.string().trim().min(5, "Title is required.").max(200),
  slug,
  excerpt: z.string().trim().min(10, "Write a short excerpt.").max(400),
  body: z.string().trim().min(20, "Body is too short.").max(50_000),
  coverImage: imagePath,
  author: z.string().trim().min(2, "Author is required.").max(100),
  metaTitle: z.string().trim().min(5, "SEO title is required.").max(70, "Keep SEO titles under 70 characters."),
  metaDescription: z.string().trim().min(20, "SEO description is required.").max(170, "Keep meta descriptions under 170 characters."),
});

async function save<T extends z.ZodType>(
  schema: T,
  form: FormData,
  write: (data: z.output<T>, id: string | null, form: FormData) => Promise<unknown>,
  back: string,
): Promise<FormState> {
  await requireAdmin();
  // Repeated fields (checkbox lists) are joined with commas so they can be echoed back.
  const raw: Record<string, string> = {};
  for (const [k, v] of form) if (typeof v === "string") raw[k] = k in raw ? `${raw[k]},${v}` : v;
  const parsed = schema.safeParse(raw);
  // values are echoed back because React resets the form after every action
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error), values: raw };
  const id = (form.get("id") as string) || null;
  try {
    await write(parsed.data, id, form);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { message: "That slug is already used.", errors: { slug: "Slug must be unique." }, values: raw };
    console.error(e);
    return { message: "Could not save. Please try again.", values: raw };
  }
  revalidatePath("/", "layout");
  redirect(back);
}

/** Ids from a checkbox list, e.g. <input type="checkbox" name="collectionIds" value={id}>. */
const ids = (form: FormData, name: string) =>
  form.getAll(name).filter((v): v is string => typeof v === "string" && v.length > 0 && v.length <= 50).slice(0, 500).map((id) => ({ id }));

export async function saveProduct(_prev: FormState, form: FormData) {
  return save(productSchema, form, (data, id, f) => {
    const collections = ids(f, "collectionIds");
    return id
      ? db.product.update({ where: { id }, data: { ...data, collections: { set: collections } } })
      : db.product.create({ data: { ...data, collections: { connect: collections } } });
  }, "/admin/products");
}

export async function saveCollection(_prev: FormState, form: FormData) {
  return save(collectionSchema, form, (data, id, f) => {
    const products = ids(f, "productIds");
    return id
      ? db.collection.update({ where: { id }, data: { ...data, products: { set: products } } })
      : db.collection.create({ data: { ...data, products: { connect: products } } });
  }, "/admin/collections");
}

export async function deleteCollection(form: FormData) {
  await requireAdmin();
  await db.collection.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}

export async function saveArticle(_prev: FormState, form: FormData) {
  return save(articleSchema, form, (data, id) => (id ? db.article.update({ where: { id }, data }) : db.article.create({ data })), "/admin/articles");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  await db.product.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}

export async function deleteArticle(form: FormData) {
  await requireAdmin();
  await db.article.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}
