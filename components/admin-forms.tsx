"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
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
  onChange?: (v: string) => void;
};

function Field({ name, label, state, defaultValue, hint, rows, type = "text", onChange }: FieldProps) {
  const err = state?.errors?.[name];
  const props = {
    id: name,
    name,
    defaultValue: state?.values?.[name] ?? defaultValue,
    className: "input",
    "aria-invalid": !!err,
    "aria-describedby": [hint && `${name}-hint`, err && `${name}-err`].filter(Boolean).join(" ") || undefined,
    onChange: onChange && ((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)),
  };
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
      {hint && <p id={`${name}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>}
      {err && <p id={`${name}-err`} className="error">{err}</p>}
    </div>
  );
}

const card = "space-y-5 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-6";
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className={card}>
    <h2 className="text-base font-semibold text-ink">{title}</h2>
    {children}
  </section>
);

function SaveBar({ state, pending, back }: { state: FormState; pending: boolean; back: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-3 border-t border-line bg-white/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      {state?.message && <p role="alert" className="mr-auto text-sm font-semibold text-sale">{state.message}</p>}
      <Link href={back} className="btn-outline h-10 px-5 text-sm">Cancel</Link>
      <button className="btn h-10 px-6 text-sm" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
    </div>
  );
}

const splitLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState(String(state?.values?.images ?? product?.images ?? ""));
  const [colors, setColors] = useState(String(state?.values?.colors ?? product?.colors ?? ""));
  const swatches = colors.split(",").map((c) => c.split(":").map((x) => x.trim())).filter(([n, h]) => n && /^#[0-9a-f]{3,8}$/i.test(h ?? ""));

  return (
    <form action={action} noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <Section title="Basics">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="name" label="Name" state={state} defaultValue={product?.name} />
              <Field name="slug" label="Slug (URL)" state={state} defaultValue={product?.slug} hint="e.g. chai-pila-do-tee → /product/chai-pila-do-tee" />
            </div>
            <div>
              <label htmlFor="category" className="label">Category</label>
              <select id="category" name="category" defaultValue={state?.values?.category ?? product?.category ?? CATEGORIES[0].slug} className="input">
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <Field name="description" label="Description" rows={4} state={state} defaultValue={product?.description} />
            <Field name="details" label="Details" rows={4} state={state} defaultValue={product?.details} hint="One bullet per line." />
          </Section>

          <Section title="Images">
            <Field name="images" label="Image paths" rows={3} state={state} defaultValue={product?.images} onChange={setImages} hint="One per line. First image is the main photo, second shows on hover. Use /images/products/file.webp or a full https:// URL." />
            {splitLines(images).length > 0 && (
              <ul className="flex flex-wrap gap-3" aria-label="Image preview">
                {splitLines(images).map((src, i) => (
                  <li key={src + i} className="relative">
                    <img src={src} alt="" className="h-24 w-24 rounded-xl bg-card object-contain p-1" />
                    <span className="absolute left-1 top-1 rounded-full bg-white/90 px-1.5 text-[10px] font-semibold">{i === 0 ? "Main" : i === 1 ? "Hover" : i + 1}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className="space-y-4 lg:space-y-6">
          <Section title="Pricing">
            <Field name="price" label="Price (Rs.)" type="number" state={state} defaultValue={product?.price} />
            <Field name="compareAtPrice" label="Compare-at price (optional)" type="number" state={state} defaultValue={product?.compareAtPrice ?? ""} hint="Higher than the price = on sale (red price + Sale badge)." />
          </Section>

          <Section title="Variants">
            <Field name="sizes" label="Sizes" state={state} defaultValue={product?.sizes ?? "S,M,L,XL"} hint='Comma separated. "One Size" for accessories.' />
            <Field name="colors" label="Colour swatches" state={state} defaultValue={product?.colors} onChange={setColors} hint="Name:#hex, comma separated, e.g. Black:#151515,White:#f4f4f4" />
            {swatches.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Swatch preview">
                {swatches.map(([n, h]) => (
                  <li key={n} className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-xs">
                    <span className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: h }} /> {n}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Visibility">
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="featured" defaultChecked={state?.values ? state.values.featured === "on" : product?.featured} className="mt-0.5 h-5 w-5 accent-[#405793]" />
              <span><span className="font-semibold text-ink">Featured</span><br /><span className="text-muted">Shows in Top Selling Sarcasm on the home page.</span></span>
            </label>
          </Section>
        </div>
      </div>
      <SaveBar state={state} pending={pending} back="/admin/products" />
    </form>
  );
}

export function ArticleForm({ article }: { article?: Article }) {
  const [state, action, pending] = useActionState(saveArticle, null);
  const [cover, setCover] = useState(String(state?.values?.coverImage ?? article?.coverImage ?? "/images/journal/behind-the-brand.svg"));
  return (
    <form action={action} noValidate>
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-6">
        <Section title="Content">
          <Field name="title" label="Title" state={state} defaultValue={article?.title} />
          <Field name="excerpt" label="Excerpt" rows={2} state={state} defaultValue={article?.excerpt} />
          <Field name="body" label="Body" rows={16} state={state} defaultValue={article?.body} hint='Separate paragraphs with a blank line. Start a line with "## " for a heading.' />
        </Section>
        <div className="space-y-4 lg:space-y-6">
          <Section title="Details">
            <Field name="slug" label="Slug (URL)" state={state} defaultValue={article?.slug} hint="→ /journal/your-slug" />
            <Field name="author" label="Author" state={state} defaultValue={article?.author ?? "The Clownery Team"} />
            <Field name="coverImage" label="Cover image" state={state} defaultValue={cover} onChange={setCover} />
            {cover && <img src={cover} alt="" className="aspect-[4/3] w-full rounded-xl bg-bone object-cover" />}
          </Section>
          <Section title="SEO">
            <Field name="metaTitle" label="SEO title" state={state} defaultValue={article?.metaTitle} hint="Search results and browser tab. Max 70 characters." />
            <Field name="metaDescription" label="Meta description" rows={3} state={state} defaultValue={article?.metaDescription} hint="Max 170 characters." />
          </Section>
        </div>
      </div>
      <SaveBar state={state} pending={pending} back="/admin/articles" />
    </form>
  );
}

export function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  return (
    <button className="rounded-lg px-3 py-1.5 font-medium text-sale hover:bg-red-50" onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
