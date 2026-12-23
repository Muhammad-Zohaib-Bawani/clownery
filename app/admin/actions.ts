"use server";

import { revalidatePath } from "next/cache";
import { nextFree, slugify } from "@/lib/slug";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { logIn, logOut, requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/config";
import { fieldErrors } from "@/lib/validation";

export type FormState = { message?: string; ok?: boolean; errors?: Record<string, string>; values?: Record<string, string> } | null;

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

const imagePath = z.string().regex(/^(\/|https?:\/\/)\S+$/, "Each image must be a /path or an http(s) URL.");

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  price: z.coerce.number({ error: "Price must be a number." }).int("Use a whole number.").min(1, "Price must be above 0.").max(10_000_000),
  description: z.string().trim().min(10, "Write at least a sentence.").max(3000),
  details: z.string().trim().max(3000).default(""),
  // Checkboxes: absent when none is ticked, joined with commas by save() otherwise.
  sizes: z.preprocess(
    (v) => v ?? "",
    z
      .string()
      .max(200)
      .transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean).join(","))
      .pipe(z.string().min(1, "Tick at least one size.")),
  ),
  // Listing photos picked in admin (main, hover). Empty = first two colour photos, filled in below.
  images: z
    .string()
    .default("")
    .transform((s) => s.split("\n").map((x) => x.trim()).filter(Boolean))
    .pipe(z.array(imagePath).max(2, "Pick at most 2 listing images.")),
  // Sent by the colour editor as one JSON field: [{ name, hex, images }].
  colorways: z
    .string()
    .default("[]")
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Colours could not be read." });
        return z.NEVER;
      }
    })
    .pipe(
      z
        .array(
          z.object({
            name: z.string().trim().min(1, "Every colour needs a name.").max(40),
            hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a colour."),
            images: z.array(z.string().trim()).transform((a) => a.filter(Boolean)).pipe(z.array(imagePath).max(10, "Max 10 images per colour.")),
          }),
        )
        .min(1, "Add at least one colour with a front photo.")
        .max(20)
        .refine((a) => new Set(a.map((c) => c.name.toLowerCase())).size === a.length, "Two colours have the same name.")
        .superRefine((a, ctx) => {
          // A colour without photos could be picked by a customer with nothing to show.
          const bare = a.find((c) => !c.images.length);
          if (bare) ctx.addIssue({ code: "custom", message: `Add a front photo for ${bare.name}, or remove that colour.` });
        }),
    ),
  featured: z.preprocess((v) => v === "on", z.boolean()),
  compareAtPrice: z.preprocess(
    (v) => (v === "" || v == null ? null : Number(v)),
    z.number({ error: "Compare-at price must be a number." }).int().min(1).max(10_000_000).nullable(),
  ),
})
  .refine((d) => d.compareAtPrice == null || d.compareAtPrice > d.price, { path: ["compareAtPrice"], message: "Must be higher than the price (or leave empty)." })
  // colors: "" retires the legacy swatch list once colorways are saved.
  .transform((d) => ({ ...d, images: (d.images.length ? d.images : d.colorways.flatMap((c) => c.images).slice(0, 2)).join("\n"), colors: "" }));

const collectionSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(60),
  description: z.string().trim().max(300).default(""),
  position: z.coerce.number({ error: "Order must be a number." }).int().min(0).max(999).default(0),
});

const articleSchema = z.object({
  title: z.string().trim().min(5, "Title is required.").max(200),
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
      return { message: "Something with this name was just saved. Please try again.", values: raw };
    console.error(e);
    return { message: "Could not save. Please try again.", values: raw };
  }
  revalidatePath("/", "layout");
  redirect(back);
}

// Slug is made from the name on create and never changes after, so live URLs and saved carts keep working.
// ponytail: a race between two creates with the same name hits the unique index (P2002) and asks to retry.
async function uniqueSlug(text: string, taken: (prefix: string) => Promise<{ slug: string }[]>) {
  const base = slugify(text);
  return nextFree(base, (await taken(base)).map((r) => r.slug));
}

/** Ids from a checkbox list, e.g. <input type="checkbox" name="collectionIds" value={id}>. */
const ids = (form: FormData, name: string) =>
  form.getAll(name).filter((v): v is string => typeof v === "string" && v.length > 0 && v.length <= 50).slice(0, 500).map((id) => ({ id }));

export async function saveProduct(_prev: FormState, form: FormData) {
  return save(productSchema, form, (data, id, f) => {
    const collections = ids(f, "collectionIds");
    return id
      ? db.product.update({ where: { id }, data: { ...data, collections: { set: collections } } })
      : uniqueSlug(data.name, (p) => db.product.findMany({ where: { slug: { startsWith: p } }, select: { slug: true } })).then((slug) =>
          db.product.create({ data: { ...data, slug, collections: { connect: collections } } }));
  }, "/admin/products");
}

export async function saveCollection(_prev: FormState, form: FormData) {
  return save(collectionSchema, form, (data, id, f) => {
    const products = ids(f, "productIds");
    return id
      ? db.collection.update({ where: { id }, data: { ...data, products: { set: products } } })
      : uniqueSlug(data.name, (p) => db.collection.findMany({ where: { slug: { startsWith: p } }, select: { slug: true } })).then((slug) =>
          db.collection.create({ data: { ...data, slug, products: { connect: products } } }));
  }, "/admin/collections");
}

export async function deleteCollection(form: FormData) {
  await requireAdmin();
  await db.collection.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}

export async function saveArticle(_prev: FormState, form: FormData) {
  return save(articleSchema, form, async (data, id) =>
    id
      ? db.article.update({ where: { id }, data })
      : db.article.create({ data: { ...data, slug: await uniqueSlug(data.title, (p) => db.article.findMany({ where: { slug: { startsWith: p } }, select: { slug: true } })) } }),
  "/admin/articles");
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

/** Approve (show on the home page) or hide a customer review. */
export async function setReviewApproved(form: FormData) {
  await requireAdmin();
  await db.review.updateMany({ where: { id: String(form.get("id")) }, data: { approved: form.get("approved") === "true" } });
  revalidatePath("/", "layout");
}

export async function deleteReview(form: FormData) {
  await requireAdmin();
  await db.review.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}

const paymentAccountSchema = z
  .object({
    id: z.enum(["Easypaisa", "Meezan"]),
    enabled: z.preprocess((v) => v === "on", z.boolean()),
    accountTitle: z.string().trim().max(80, "Keep it under 80 characters.").default(""),
    accountNumber: z.string().trim().max(40, "Too long.").regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes only.").default(""),
  })
  .refine((d) => !d.enabled || d.accountNumber.length >= 6, { path: ["accountNumber"], message: "Add the number before switching this on." });

/** Saves where customers send Easypaisa / Meezan payments; checkout shows a method when it is on with a number. */
export async function savePaymentAccount(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
  const parsed = paymentAccountSchema.safeParse(raw);
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error), values: raw };
  const { id, ...data } = parsed.data;
  await db.paymentAccount.upsert({ where: { id }, update: data, create: { id, ...data } });
  revalidatePath("/checkout");
  return { message: "Saved.", ok: true };
}
