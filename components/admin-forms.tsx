"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Article, Collection, Product } from "@prisma/client";
import { saveArticle, saveCollection, saveProduct, type FormState } from "@/app/admin/actions";
import { colorways as savedColorways, type Colorway } from "@/lib/colorways";

type FieldProps = {
  name: string;
  label: string;
  state: FormState;
  defaultValue?: string | number;
  value?: string; // controlled (e.g. filled in by an upload); takes over from defaultValue
  hint?: string;
  rows?: number;
  type?: string;
  onChange?: (v: string) => void;
};

function Field({ name, label, state, defaultValue, value, hint, rows, type = "text", onChange }: FieldProps) {
  const err = state?.errors?.[name];
  const props = {
    id: name,
    name,
    ...(value !== undefined ? { value } : { defaultValue: state?.values?.[name] ?? defaultValue }),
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

/** Sends picked image(s) to /admin/upload one by one and hands back each stored URL. */
function UploadButton({ onUploaded, multiple = false, label = "Upload image" }: { onUploaded: (url: string) => void; multiple?: boolean; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function upload(files: File[]) {
    setBusy(true);
    setErr("");
    for (const file of files) {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/admin/upload", { method: "POST", body }).catch(() => null);
      const data: { url?: string; error?: string } | null = await res?.json().catch(() => null);
      if (!res?.ok || !data?.url) {
        setErr(data?.error ?? "Upload failed. Check your connection and try again.");
        break;
      }
      onUploaded(data.url);
    }
    setBusy(false);
  }

  return (
    <div>
      <label className={`btn-outline h-9 cursor-pointer px-4 text-xs has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Uploading…" : label}
        {/* no name: never posted with the product form */}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple={multiple}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            if (files.length) upload(files);
          }}
        />
      </label>
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}

/** Rows of name + swatch + that colour's photos; posted as one JSON field, validated on the server. */
function ColorwaysEditor({ initial, error }: { initial: Colorway[]; error?: string }) {
  // images kept as raw textarea text while editing, split on save
  // legacy swatches may be #abc; <input type="color"> needs #aabbcc
  const hex6 = (h: string) => (h.length === 4 ? "#" + [...h.slice(1)].map((x) => x + x).join("") : h.slice(0, 7));
  const [rows, setRows] = useState(initial.map((c) => ({ ...c, hex: hex6(c.hex), text: c.images.join("\n") })));
  const set = (i: number, patch: Partial<(typeof rows)[number]>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const value = JSON.stringify(rows.map(({ name, hex, text }) => ({ name, hex, images: text.split("\n") })));

  return (
    <>
      <input type="hidden" name="colorways" value={value} />
      {rows.length === 0 && <p className="text-sm text-muted">No colours. Customers just pick a size.</p>}
      <ul className="space-y-4">
        {rows.map((c, i) => (
          <li key={i} className="space-y-3 rounded-xl border border-line p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor={`cw-name-${i}`} className="label">Colour name</label>
                <input id={`cw-name-${i}`} value={c.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="e.g. Black" className="input" />
              </div>
              <label className="shrink-0">
                <span className="sr-only">Swatch colour for {c.name || "this colour"}</span>
                <input type="color" value={c.hex} onChange={(e) => set(i, { hex: e.target.value })} className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-white p-1" />
              </label>
              <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="h-11 shrink-0 rounded-full px-3 text-xs font-semibold text-muted hover:bg-red-50 hover:text-sale">
                Remove<span className="sr-only"> {c.name}</span>
              </button>
            </div>
            <div>
              <label htmlFor={`cw-img-${i}`} className="label">Images for this colour</label>
              <textarea id={`cw-img-${i}`} rows={3} value={c.text} onChange={(e) => set(i, { text: e.target.value })} placeholder={"/images/products/tee-black-front.webp\n/images/products/tee-black-back.webp"} className="input" />
              <p className="mt-1.5 text-xs text-muted">One per line, front first. Shown on the product page when this colour is picked.</p>
            </div>
            <UploadButton
              multiple
              label="Upload images"
              onUploaded={(url) => setRows((r) => r.map((x, j) => (j === i ? { ...x, text: (x.text.trim() ? x.text.trim() + "\n" : "") + url } : x)))}
            />
            {splitLines(c.text).length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label={`${c.name} images`}>
                {splitLines(c.text).map((src, k) => (
                  <li key={src + k}><img src={src} alt="" className="h-16 w-16 rounded-lg bg-card object-contain p-0.5" /></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setRows((r) => [...r, { name: "", hex: "#151515", images: [], text: "" }])} className="btn-outline h-10 px-5 text-sm">
        + Add colour
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

/** Checked ids: echoed values after a failed save, else the saved ones. */
const checkedIds = (state: FormState, name: string, saved: { id: string }[] = []) =>
  new Set(state?.values ? (state.values[name] ?? "").split(",") : saved.map((x) => x.id));

export function ProductForm({ product, collections }: { product?: Product & { collections: { id: string }[] }; collections: Pick<Collection, "id" | "name">[] }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const inCollections = checkedIds(state, "collectionIds", product?.collections);
  const [savedFront = "", savedBack = ""] = splitLines(product?.images ?? "");
  const [front, setFront] = useState(String(state?.values?.front ?? savedFront));
  const [back, setBack] = useState(String(state?.values?.back ?? savedBack));

  return (
    <form action={action} noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <Section title="Basics">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="name" label="Name" state={state} defaultValue={product?.name} hint={product ? `URL: /product/${product.slug}` : "The URL is made from the name."} />
            </div>
            <Field name="description" label="Description" rows={4} state={state} defaultValue={product?.description} />
            <Field name="details" label="Details" rows={4} state={state} defaultValue={product?.details} hint="One bullet per line." />
          </Section>

          <Section title="Images">
            <p className="-mt-2 text-xs text-muted">Shown on shop cards (back on hover) and on the product page until a colour is picked. Use /images/products/file.webp or a full https:// URL.</p>
            <div className="grid gap-5 sm:grid-cols-2">
              {([["front", "Front image", front, setFront], ["back", "Back image (optional)", back, setBack]] as const).map(([name, label, v, set]) => (
                <div key={name} className="space-y-3">
                  <Field name={name} label={label} state={state} value={v} onChange={set} />
                  <UploadButton onUploaded={set} />
                  {v && <img src={v} alt="" className="aspect-square w-full max-w-40 rounded-xl bg-card object-contain p-1" />}
                </div>
              ))}
            </div>
          </Section>

          <Section title="Colours">
            <ColorwaysEditor initial={state?.values?.colorways ? JSON.parse(state.values.colorways) : product ? savedColorways(product) : []} error={state?.errors?.colorways} />
          </Section>
        </div>

        <div className="space-y-4 lg:space-y-6">
          <Section title="Pricing">
            <Field name="price" label="Price (Rs.)" type="number" state={state} defaultValue={product?.price} />
            <Field name="compareAtPrice" label="Compare-at price (optional)" type="number" state={state} defaultValue={product?.compareAtPrice ?? ""} hint="Higher than the price = on sale (red price + Sale badge)." />
          </Section>

          <Section title="Variants">
            <Field name="sizes" label="Sizes" state={state} defaultValue={product?.sizes ?? "S,M,L,XL"} hint='Comma separated. "One Size" for accessories.' />
          </Section>

          <Section title="Collections">
            {collections.length === 0 ? (
              <p className="text-sm text-muted">No collections yet. <Link href="/admin/collections/new" className="font-semibold text-brand-dark underline-offset-4 hover:underline">Create one</Link>.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {collections.map((c) => (
                  <label key={c.id} className="cursor-pointer">
                    <input type="checkbox" name="collectionIds" value={c.id} defaultChecked={inCollections.has(c.id)} className="peer sr-only" />
                    <span className="chip h-9 px-4 peer-checked:border-transparent peer-checked:bg-brand-gradient peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">{c.name}</span>
                  </label>
                ))}
              </div>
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

type PickProduct = { id: string; name: string; image: string };

export function CollectionForm({ collection, products }: { collection?: Collection & { products: { id: string }[] }; products: PickProduct[] }) {
  const [state, action, pending] = useActionState(saveCollection, null);
  const initial = checkedIds(state, "productIds", collection?.products);
  const [picked, setPicked] = useState(initial.size);
  const [filter, setFilter] = useState("");
  const f = filter.trim().toLowerCase();

  return (
    <form action={action} noValidate>
      {collection && <input type="hidden" name="id" value={collection.id} />}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <Section title="Details">
            <Field name="name" label="Name" state={state} defaultValue={collection?.name} hint={collection ? `Shown in the store's Collections menu. URL: /shop?collection=${collection.slug}` : "Shown in the store's Collections menu. The URL is made from the name."} />
            <Field name="description" label="Description (optional)" rows={3} state={state} defaultValue={collection?.description} />
            <Field name="position" label="Menu order" type="number" state={state} defaultValue={collection?.position ?? 0} hint="Lower numbers show first." />
          </Section>
        </div>
        <Section title={`Products (${picked} selected)`}>
          <label htmlFor="product-filter" className="sr-only">Filter products</label>
          <input id="product-filter" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter products" className="input h-10 rounded-full text-sm" />
          {products.length === 0 ? (
            <p className="text-sm text-muted">No products yet.</p>
          ) : (
            <ul className="-mx-2 max-h-[520px] space-y-1 overflow-y-auto px-2" onChange={(e) => setPicked(e.currentTarget.querySelectorAll("input:checked").length)}>
              {products.map((p) => (
                // Filtered-out rows are hidden, not removed, so they still submit.
                <li key={p.id} hidden={!!f && !p.name.toLowerCase().includes(f)}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-colors hover:bg-bone has-[:checked]:bg-sky/40">
                    <input type="checkbox" name="productIds" value={p.id} defaultChecked={initial.has(p.id)} className="h-5 w-5 shrink-0 accent-[#405793]" />
                    <img src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-card object-contain p-0.5" />
                    <span className="text-sm font-medium text-ink">{p.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
      <SaveBar state={state} pending={pending} back="/admin/collections" />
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
            {article && <p className="text-xs text-muted">URL: /journal/{article.slug}</p>}
            <Field name="author" label="Author" state={state} defaultValue={article?.author ?? "The Clownery Team"} />
            <Field name="coverImage" label="Cover image" state={state} value={cover} onChange={setCover} />
            <UploadButton onUploaded={setCover} />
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
