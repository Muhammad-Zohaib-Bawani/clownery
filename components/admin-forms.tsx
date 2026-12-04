"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Article, Product } from "@prisma/client";
import { saveArticle, saveProduct, type FormState } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/config";

type FieldProps = {
  name: string;
  label: string;
  state: FormState;
  defaultValue?: string | number;
  hint?: string;
  rows?: number;
  type?: string;
};

function Field({ name, label, state, defaultValue, hint, rows, type = "text" }: FieldProps) {
  const err = state?.errors?.[name];
  const props = {
    id: name,
    name,
    defaultValue: state?.values?.[name] ?? defaultValue,
    className: "input",
    "aria-invalid": !!err,
    "aria-describedby": [hint && `${name}-hint`, err && `${name}-err`].filter(Boolean).join(" ") || undefined,
  };
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
      {hint && <p id={`${name}-hint`} className="mt-1 text-sm text-neutral-600">{hint}</p>}
      {err && <p id={`${name}-err`} className="error">{err}</p>}
    </div>
  );
}

function FormShell({ state, pending, back, children }: { state: FormState; pending: boolean; back: string; children: React.ReactNode }) {
  return (
    <>
      {state?.message && <p role="alert" className="border-[3px] border-black bg-black p-3 font-medium text-white">{state.message}</p>}
      {children}
      <div className="flex gap-3">
        <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        <Link href={back} className="btn-outline">Cancel</Link>
      </div>
    </>
  );
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  return (
    <form action={action} className="max-w-3xl space-y-5" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      <FormShell state={state} pending={pending} back="/admin/products">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="name" label="Name" state={state} defaultValue={product?.name} />
          <Field name="slug" label="Slug (URL)" state={state} defaultValue={product?.slug} hint="e.g. honk-tee → /product/honk-tee" />
          <Field name="price" label="Price (whole PKR)" type="number" state={state} defaultValue={product?.price} />
          <div>
            <label htmlFor="category" className="label">Category</label>
            <select id="category" name="category" defaultValue={state?.values?.category ?? product?.category ?? CATEGORIES[0].slug} className="input">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="compareAtPrice" label="Compare-at price (optional)" type="number" state={state} defaultValue={product?.compareAtPrice ?? ""} hint="Set higher than the price to show it on sale (red price, Sale badge, /shop?sale=1)." />
          <Field name="colors" label="Colour swatches" state={state} defaultValue={product?.colors} hint="Name:#hex, comma separated. e.g. Black:#151515,Bone:#e9e4da" />
        </div>
        <Field name="description" label="Description" rows={4} state={state} defaultValue={product?.description} />
        <Field name="details" label="Details" rows={4} state={state} defaultValue={product?.details} hint="One bullet per line." />
        <Field name="sizes" label="Sizes" state={state} defaultValue={product?.sizes ?? "S,M,L,XL"} hint='Comma separated. Use "One Size" for non-apparel.' />
        <Field name="images" label="Images" rows={3} state={state} defaultValue={product?.images} hint="One per line. Put files in /public/images/products and enter /images/products/file.jpg, or paste a full URL." />
        <label className="flex items-center gap-3 font-medium">
          <input type="checkbox" name="featured" defaultChecked={state?.values ? state.values.featured === "on" : product?.featured} className="h-5 w-5 accent-black" /> Featured on home page
        </label>
      </FormShell>
    </form>
  );
}

export function ArticleForm({ article }: { article?: Article }) {
  const [state, action, pending] = useActionState(saveArticle, null);
  return (
    <form action={action} className="max-w-3xl space-y-5" noValidate>
      {article && <input type="hidden" name="id" value={article.id} />}
      <FormShell state={state} pending={pending} back="/admin/articles">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="title" label="Title" state={state} defaultValue={article?.title} />
          <Field name="slug" label="Slug (URL)" state={state} defaultValue={article?.slug} hint="→ /journal/your-slug" />
          <Field name="author" label="Author" state={state} defaultValue={article?.author ?? "The Clownery Team"} />
          <Field name="coverImage" label="Cover image" state={state} defaultValue={article?.coverImage ?? "/images/journal/behind-the-brand.svg"} />
        </div>
        <Field name="excerpt" label="Excerpt" rows={2} state={state} defaultValue={article?.excerpt} />
        <Field name="body" label="Body" rows={14} state={state} defaultValue={article?.body} hint='Separate paragraphs with a blank line. Start a line with "## " for a heading.' />
        <Field name="metaTitle" label="SEO title" state={state} defaultValue={article?.metaTitle} hint="Shown in search results and browser tabs. Max 70 characters." />
        <Field name="metaDescription" label="Meta description" rows={2} state={state} defaultValue={article?.metaDescription} hint="Max 170 characters." />
      </FormShell>
    </form>
  );
}

export function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  return (
    <button className="font-medium underline underline-offset-4" onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
