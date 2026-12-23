"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Article, Collection, Product } from "@prisma/client";
import { saveArticle, saveCollection, savePaymentAccount, saveProduct, type FormState } from "@/app/admin/actions";
import { colorways as savedColorways, type Colorway } from "@/lib/colorways";
import { SIZE_OPTIONS } from "@/lib/config";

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

type ColourRow = { name: string; hex: string; front: string; back: string };
const DEFAULT_COLOURS: ColourRow[] = [
  { name: "Black", hex: "#151515", front: "", back: "" },
  { name: "White", hex: "#f4f4f4", front: "", back: "" },
];
// legacy swatches may be #abc; <input type="color"> needs #aabbcc
const hex6 = (h: string) => (h.length === 4 ? "#" + [...h.slice(1)].map((x) => x + x).join("") : h.slice(0, 7));
const toRows = (c: Colorway[]): ColourRow[] => c.map(({ name, hex, images: [front = "", back = ""] }) => ({ name, hex: hex6(hex), front, back }));

/** One photo slot: preview, upload button, and a path box for /images/... or https:// URLs. */
function ImageSlot({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="label">{label}</label>
      {value ? (
        <img src={value} alt="" className="aspect-square w-full rounded-xl bg-card object-contain p-1" />
      ) : (
        <div className="flex aspect-square w-full items-center justify-center rounded-xl border-2 border-dashed border-line text-xs text-muted">No image</div>
      )}
      <div className="flex items-start gap-2">
        <UploadButton onUploaded={onChange} label="Upload" />
        {value && <button type="button" onClick={() => onChange("")} className="h-9 rounded-full px-3 text-xs font-semibold text-muted hover:bg-red-50 hover:text-sale">Clear</button>}
      </div>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="or paste a path / URL" className="input h-9 text-xs" />
    </div>
  );
}

/** Colour rows (name, swatch, front + back photo); posted as one JSON field, validated on the server. */
function ColorwaysEditor({ rows, setRows, error }: { rows: ColourRow[]; setRows: React.Dispatch<React.SetStateAction<ColourRow[]>>; error?: string }) {
  const set = (i: number, patch: Partial<ColourRow>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const value = JSON.stringify(rows.map(({ name, hex, front, back }) => ({ name, hex, images: [front, back] })));

  return (
    <>
      <input type="hidden" name="colorways" value={value} />
      <ul className="space-y-4">
        {rows.map((c, i) => (
          <li key={i} className="space-y-4 rounded-xl border border-line p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor={`cw-name-${i}`} className="label">Colour name</label>
                <input id={`cw-name-${i}`} value={c.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="e.g. Navy" className="input" />
              </div>
              <label className="shrink-0">
                <span className="sr-only">Swatch colour for {c.name || "this colour"}</span>
                <input type="color" value={c.hex} onChange={(e) => set(i, { hex: e.target.value })} className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-white p-1" />
              </label>
              <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="h-11 shrink-0 rounded-full px-3 text-xs font-semibold text-muted hover:bg-red-50 hover:text-sale">
                Remove<span className="sr-only"> {c.name}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <ImageSlot id={`cw-front-${i}`} label="Front" value={c.front} onChange={(v) => set(i, { front: v })} />
              <ImageSlot id={`cw-back-${i}`} label="Back (optional)" value={c.back} onChange={(v) => set(i, { back: v })} />
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="text-sm text-muted">No colours yet. Add at least one with a front photo.</p>}
      <button type="button" onClick={() => setRows((r) => [...r, { name: "", hex: "#151515", front: "", back: "" }])} className="btn-outline h-10 px-5 text-sm">
        + Add colour
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

/** Pick up to 2 of the product's photos for shop listings (1st = main, 2nd = hover). None picked = first two. */
function ListingPicker({ pool, picked, setPicked, error }: { pool: string[]; picked: string[]; setPicked: React.Dispatch<React.SetStateAction<string[]>>; error?: string }) {
  const chosen = picked.filter((src) => pool.includes(src)); // drops photos removed from their colour
  const listing = chosen.length ? chosen : pool.slice(0, 2);
  const toggle = (src: string) => setPicked(chosen.includes(src) ? chosen.filter((x) => x !== src) : chosen.length < 2 ? [...chosen, src] : chosen);

  return (
    <>
      <input type="hidden" name="images" value={listing.join("\n")} />
      <p className="-mt-2 text-xs text-muted">
        Pick up to 2 for shop cards: the 1st is the main photo, the 2nd shows on hover.
        {!chosen.length && pool.length > 0 && " Nothing picked, so the first two are used."}
        {chosen.length === 2 && " Unpick one to choose another."}
      </p>
      {pool.length === 0 ? (
        <p className="text-sm text-muted">Upload colour photos above, then pick from them here.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {pool.map((src) => {
            const at = listing.indexOf(src);
            const on = chosen.includes(src);
            return (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => toggle(src)}
                  aria-pressed={on}
                  disabled={!on && chosen.length >= 2}
                  className={`relative block w-full overflow-hidden rounded-xl bg-card p-1 transition-[box-shadow,opacity] disabled:opacity-40 ${at >= 0 ? "ring-2 ring-brand-dark ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                >
                  <img src={src} alt="" className="aspect-square w-full object-contain" />
                  {at >= 0 && (
                    <span className="absolute left-1 top-1 rounded-full bg-white/90 px-1.5 text-[10px] font-semibold">
                      {at === 0 ? "Main" : "Hover"}{on ? "" : " (auto)"}
                    </span>
                  )}
                  <span className="sr-only">{on ? "Selected, click to unpick" : "Pick for listing"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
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
  const saved = product ? savedColorways(product) : [];
  const [rows, setRows] = useState<ColourRow[]>(saved.length ? toRows(saved) : product ? [] : DEFAULT_COLOURS);
  const savedImages = splitLines(product?.images ?? "");
  const [picked, setPicked] = useState(savedImages);
  // Every photo across colours, plus older listing images not tied to a colour (products saved before colours had photos).
  const pool = [...new Set([...rows.flatMap((r) => [r.front.trim(), r.back.trim()]), ...savedImages].filter(Boolean))];
  const productSizes = (product?.sizes ?? "").split(",").filter(Boolean);
  const sizeOptions = [...new Set([...SIZE_OPTIONS, ...productSizes])];
  // all ticked for a new product; echoed after a failed save; else the saved ones
  const sizesOn = new Set(state?.values ? (state.values.sizes ?? "").split(",") : product ? productSizes : sizeOptions);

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

          <Section title="Colours">
            <ColorwaysEditor rows={rows} setRows={setRows} error={state?.errors?.colorways} />
          </Section>

          <Section title="Listing images">
            <ListingPicker pool={pool} picked={picked} setPicked={setPicked} error={state?.errors?.images} />
          </Section>
        </div>

        <div className="space-y-4 lg:space-y-6">
          <Section title="Pricing">
            <Field name="price" label="Price (Rs.)" type="number" state={state} defaultValue={product?.price} />
            <Field name="compareAtPrice" label="Compare-at price (optional)" type="number" state={state} defaultValue={product?.compareAtPrice ?? ""} hint="Higher than the price = on sale (red price + Sale badge)." />
          </Section>

          <Section title="Variants">
            <fieldset>
              <legend className="label">Sizes</legend>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((sz) => (
                  <label key={sz} className="cursor-pointer">
                    <input type="checkbox" name="sizes" value={sz} defaultChecked={sizesOn.has(sz)} className="peer sr-only" />
                    <span className="chip h-9 min-w-12 justify-center px-4 peer-checked:border-transparent peer-checked:bg-brand-gradient peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">{sz}</span>
                  </label>
                ))}
              </div>
              {state?.errors?.sizes && <p className="error" role="alert">{state.errors.sizes}</p>}
            </fieldset>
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

/** One online payment method (Easypaisa / Meezan): switch, account title and number. */
export function PaymentAccountForm({ method, saved }: { method: { id: string; title: string; numberLabel: string }; saved?: { enabled: boolean; accountTitle: string; accountNumber: string } }) {
  const [state, action, pending] = useActionState(savePaymentAccount, null);
  // Field ids must be unique when two of these forms share the page.
  const f = (name: string) => `${method.id}-${name}`;
  const err = state?.errors ?? {};
  const v = (k: string, fallback: string) => state?.values?.[k] ?? fallback;

  return (
    <form action={action} noValidate className={card}>
      <input type="hidden" name="id" value={method.id} />
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">{method.title}</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="enabled" defaultChecked={state?.values ? state.values.enabled === "on" : saved?.enabled} className="h-5 w-5 accent-[#405793]" />
          Show at checkout
        </label>
      </div>
      <div>
        <label htmlFor={f("title")} className="label">Account title</label>
        <input id={f("title")} name="accountTitle" defaultValue={v("accountTitle", saved?.accountTitle ?? "")} maxLength={80} placeholder="Name on the account" className="input" aria-invalid={!!err.accountTitle} />
        {err.accountTitle && <p className="error">{err.accountTitle}</p>}
      </div>
      <div>
        <label htmlFor={f("number")} className="label">{method.numberLabel}</label>
        <input id={f("number")} name="accountNumber" defaultValue={v("accountNumber", saved?.accountNumber ?? "")} maxLength={40} className="input font-mono" aria-invalid={!!err.accountNumber} aria-describedby={err.accountNumber ? f("number-err") : undefined} />
        {err.accountNumber && <p id={f("number-err")} className="error">{err.accountNumber}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="btn h-10 px-6 text-sm" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        {state?.message && <p role="status" className={`text-sm font-semibold ${state.ok ? "text-emerald-700" : "text-sale"}`}>{state.message}</p>}
      </div>
    </form>
  );
}
