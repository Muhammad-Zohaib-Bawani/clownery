"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { placeOrder } from "@/app/actions";
import { FreeShippingNote, TotalsTable, lineKey, useCart, variantLabel } from "@/components/cart";
import { rememberOrder } from "@/components/my-orders";
import { TeeThumb } from "@/components/tee-thumb";
import { formatPrice, type ActivePayment } from "@/lib/config";
import { checkoutSchema, fieldErrors, type CheckoutField, type CheckoutInput } from "@/lib/validation";

type Field = { name: CheckoutField; label: string; type?: string; auto?: string; optional?: boolean; wide?: boolean; textarea?: boolean; placeholder?: string; inputMode?: "tel" | "email" | "numeric" };

const SECTIONS: { title: string; sub: string; fields: Field[] }[] = [
  {
    title: "Contact",
    sub: "We call or WhatsApp to confirm your order before it ships.",
    fields: [
      { name: "fullName", label: "Full name", auto: "name", wide: true },
      { name: "phone", label: "Phone", type: "tel", auto: "tel", inputMode: "tel", placeholder: "0300 1234567" },
      { name: "email", label: "Email", type: "email", auto: "email", inputMode: "email", placeholder: "you@example.com" },
    ],
  },
  {
    title: "Delivery address",
    sub: "Nationwide delivery in 2 to 5 working days.",
    fields: [
      { name: "address1", label: "Address", auto: "address-line1", wide: true, placeholder: "House, street, area" },
      { name: "address2", label: "Apartment, landmark", auto: "address-line2", optional: true, wide: true },
      { name: "city", label: "City", auto: "address-level2" },
      { name: "province", label: "Province", auto: "address-level1", placeholder: "e.g. Punjab" },
      { name: "postalCode", label: "Postal code", auto: "postal-code", inputMode: "numeric" },
      { name: "country", label: "Country", auto: "country-name" },
      { name: "notes", label: "Order notes", optional: true, wide: true, textarea: true, placeholder: "Anything the rider should know?" },
    ],
  },
];
const FIELDS = SECTIONS.flatMap((s) => s.fields);

const EMPTY: CheckoutInput = { fullName: "", email: "", phone: "", address1: "", address2: "", city: "", province: "", postalCode: "", country: "Pakistan", notes: "", payment: "COD", paymentRef: "", paymentProof: "" };

const card = "rounded-card bg-white p-5 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-7";

function Step({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <legend className="float-left mb-5 flex w-full items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white" aria-hidden>{n}</span>
      <span>
        <span className="block font-display text-base font-extrabold uppercase tracking-[-0.01em] text-ink sm:text-lg">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{sub}</span>
      </span>
    </legend>
  );
}

function PageTop({ children }: { children?: React.ReactNode }) {
  return (
    <header className="bg-gradient-to-b from-white to-sky/50">
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 sm:px-[45px] sm:pb-10 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted">
          <Link href="/cart" className="hover:text-ink">Cart</Link> <span aria-hidden>/</span> <span className="text-ink">Checkout</span>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink sm:text-5xl">Checkout</h1>
        {children}
      </div>
    </header>
  );
}

/** Online methods (ONLINE) come from the database via page.tsx; they are set in admin. */
export function CheckoutForm({ online: ONLINE }: { online: ActivePayment[] }) {
  const { lines, ready, promo, clear, totals, count } = useCart();
  const router = useRouter();
  const [values, setValues] = useState<CheckoutInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const validateField = (name: CheckoutField, v: CheckoutInput) => {
    const r = checkoutSchema.shape[name].safeParse(v[name]);
    setErrors((e) => {
      const next = { ...e };
      if (r.success) delete next[name];
      else next[name] = r.error.issues[0].message;
      return next;
    });
  };

  const focusFirstError = (errs: Record<string, string>) => {
    const first = FIELDS.find((f) => errs[f.name])?.name ?? (["paymentRef", "paymentProof"] as const).find((k) => errs[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
  };
  const method = ONLINE.find((m) => m.id === values.payment);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = checkoutSchema.safeParse(values);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setFormError("Please fix the highlighted fields.");
      return focusFirstError(errs);
    }
    setPending(true);
    try {
      const res = await placeOrder({
        customer: values,
        items: lines.map((l) => ({ productId: l.productId, size: l.size, color: l.color ?? "", custom: l.custom, design: l.design, quantity: l.quantity })),
        promoCode: promo?.code,
      });
      if (res.ok) {
        rememberOrder(res.number);
        clear();
        router.push(`/order/${res.number}`);
        return;
      }
      setErrors(res.errors ?? {});
      setFormError(res.message);
      if (res.errors) focusFirstError(res.errors);
    } catch {
      setFormError("Something went wrong. Please check your connection and try again.");
    }
    setPending(false);
  }

  if (!ready)
    return (
      <div className="pb-4">
        <PageTop />
        <div className="mx-auto grid max-w-[1280px] gap-6 px-4 pt-8 sm:px-[45px] lg:grid-cols-[1fr_420px]" aria-busy="true" aria-label="Loading checkout">
          <div className="h-96 animate-pulse rounded-card bg-bone" />
          <div className="h-72 animate-pulse rounded-card bg-bone" />
        </div>
      </div>
    );

  if (lines.length === 0 && !pending)
    return (
      <div className="pb-4">
        <PageTop />
        <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-[45px]">
          <div className="soft mx-auto max-w-xl p-10 text-center">
            <p className="font-display text-xl font-extrabold uppercase text-ink">Your cart is empty</p>
            <p className="mt-2 text-muted">Your jaib is safe. For now.</p>
            <Link href="/shop" className="btn mt-6">Back to the shop</Link>
          </div>
        </div>
      </div>
    );

  return (
    <div className="pb-4">
      <PageTop>
        <p className="mt-3 text-sm text-muted">{ONLINE.length ? `Cash on Delivery or ${ONLINE.map((m) => m.title).join(" / ")} transfer.` : "Cash on Delivery. Pay when it arrives, no card needed."}</p>
      </PageTop>

      <div className="mx-auto grid max-w-[1280px] items-start gap-6 px-4 pt-6 sm:px-[45px] sm:pt-8 lg:grid-cols-[1fr_420px] lg:gap-10">
        {/* Summary: first on phones so buyers see what they are paying for. */}
        <aside className="soft p-5 sm:p-7 lg:sticky lg:top-[141px] lg:order-last" aria-labelledby="summary-h">
          <div className="flex items-baseline justify-between">
            <h2 id="summary-h" className="font-display text-base font-extrabold uppercase tracking-[-0.01em] text-ink sm:text-lg">Order summary</h2>
            <Link href="/cart" className="text-xs font-semibold text-brand-dark underline-offset-4 hover:underline">Edit cart</Link>
          </div>
          <p className="mt-1 text-sm text-muted">{count} {count === 1 ? "item" : "items"}</p>

          <ul className="mt-5 max-h-[340px] space-y-4 overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={lineKey(l)} className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {l.design ? <TeeThumb color={l.color} className="h-16 w-16" /> : <img src={l.image} alt="" className="h-16 w-16 rounded-2xl bg-card object-contain p-1" />}
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-white">{l.quantity}<span className="sr-only"> ×</span></span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-card text-[15px] font-semibold leading-tight text-navy">{l.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{variantLabel(l)}</p>
                </div>
                <p className="shrink-0 font-card font-black text-navy">{formatPrice(l.price * l.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5"><FreeShippingNote subtotal={totals.subtotal} /></div>
          <div className="mt-5 border-t border-line pt-5 text-sm text-ink/80">
            <TotalsTable />
          </div>
          {!promo && <p className="mt-3 text-xs text-muted">Have a promo code? <Link href="/cart" className="font-semibold text-brand-dark underline-offset-4 hover:underline">Add it in your cart</Link>.</p>}
        </aside>

        <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
          {SECTIONS.map((s, i) => (
            <fieldset key={s.title} className={card}>
              <Step n={i + 1} title={s.title} sub={s.sub} />
              <div className="clear-both grid gap-4 sm:grid-cols-2">
                {s.fields.map((f) => {
                  const err = errors[f.name];
                  const common = {
                    id: f.name,
                    name: f.name,
                    value: values[f.name] ?? "",
                    autoComplete: f.auto,
                    inputMode: f.inputMode,
                    placeholder: f.placeholder,
                    className: "input",
                    "aria-invalid": !!err,
                    "aria-required": !f.optional,
                    "aria-describedby": err ? `${f.name}-error` : undefined,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                      const v = { ...values, [f.name]: e.target.value };
                      setValues(v);
                      if (errors[f.name]) validateField(f.name, v);
                    },
                    onBlur: () => validateField(f.name, values),
                  };
                  return (
                    <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
                      <label htmlFor={f.name} className="label">
                        {f.label} {f.optional && <span className="font-normal text-muted">(optional)</span>}
                      </label>
                      {f.textarea ? <textarea rows={3} {...common} /> : <input type={f.type ?? "text"} {...common} />}
                      {err && <p id={`${f.name}-error`} className="error">{err}</p>}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <fieldset className={card}>
            <Step n={3} title="Payment" sub={ONLINE.length ? "Pay the rider in cash, or transfer now and add the transaction ID and a screenshot." : "No advance payment. Pay the rider in cash."} />
            <div className="clear-both space-y-3">
              {[{ id: "COD", title: "Cash on Delivery", hint: "Pay in cash when your order arrives. Free 7-day size exchange." }, ...ONLINE.map((m) => ({ id: m.id, title: m.title, hint: "Transfer now, then add the transaction ID and a screenshot below." }))].map((m) => (
                <label key={m.id} className="flex cursor-pointer items-start gap-4 rounded-2xl border-2 border-line p-4 transition-colors has-[:checked]:border-brand-dark has-[:checked]:bg-sky/25">
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={values.payment === m.id}
                    onChange={() => {
                      setValues({ ...values, payment: m.id as CheckoutInput["payment"] });
                      setErrors(({ paymentRef: _a, paymentProof: _b, ...rest }) => rest);
                    }}
                    className="mt-0.5 h-5 w-5 accent-[#405793]"
                  />
                  <span className="flex-1">
                    <span className="block font-semibold text-ink">{m.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{m.hint}</span>
                  </span>
                </label>
              ))}

              {method && (
                <div className="space-y-4 rounded-2xl bg-bone p-4 sm:p-5">
                  <p className="text-sm text-ink/80">{method.hint}</p>
                  <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                    <dt className="text-muted">Amount</dt><dd className="font-card text-lg font-black text-navy">{formatPrice(totals.total)}</dd>
                    {method.accountTitle && <><dt className="text-muted">Account title</dt><dd className="font-semibold text-ink">{method.accountTitle}</dd></>}
                    <dt className="text-muted">{method.numberLabel}</dt>
                    <dd className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-semibold text-ink">{method.accountNumber}</span>
                      <button type="button" onClick={() => navigator.clipboard?.writeText(method.accountNumber)} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-dark hover:bg-sky/40">Copy</button>
                    </dd>
                  </dl>
                  <div>
                    <label htmlFor="paymentRef" className="label">Transaction ID</label>
                    <input
                      id="paymentRef"
                      name="paymentRef"
                      value={values.paymentRef ?? ""}
                      maxLength={40}
                      autoComplete="off"
                      placeholder="e.g. 12345678901"
                      className="input bg-white"
                      aria-invalid={!!errors.paymentRef}
                      aria-describedby={errors.paymentRef ? "paymentRef-error" : "paymentRef-hint"}
                      onChange={(e) => {
                        const v = { ...values, paymentRef: e.target.value };
                        setValues(v);
                        if (errors.paymentRef && v.paymentRef.trim().length >= 4) setErrors(({ paymentRef: _drop, ...rest }) => rest);
                      }}
                    />
                    <p id="paymentRef-hint" className="mt-1.5 text-xs text-muted">Shown in your {method.title} receipt / SMS. We confirm the payment before your order ships.</p>
                    {errors.paymentRef && <p id="paymentRef-error" className="error">{errors.paymentRef}</p>}
                  </div>
                  <ProofUpload
                    name={values.paymentProof ?? ""}
                    error={errors.paymentProof}
                    onUploaded={(paymentProof) => {
                      setValues((v) => ({ ...v, paymentProof }));
                      setErrors(({ paymentProof: _drop, ...rest }) => rest);
                    }}
                  />
                </div>
              )}
            </div>
          </fieldset>

          {formError && (
            <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 text-sm font-semibold text-sale">{formError}</p>
          )}

          <div className="space-y-3">
            <button className="btn h-14 w-full text-base shadow-[0_12px_28px_-12px_rgba(64,87,147,0.8)] active:scale-[0.99]" disabled={pending}>
              {pending ? "Placing order…" : <>Place order · {formatPrice(totals.total)}</>}
            </button>
            <p className="text-center text-xs text-muted">
              By placing your order you agree to our <Link href="/terms" className="underline underline-offset-2 hover:text-ink">terms</Link> and{" "}
              <Link href="/shipping-returns" className="underline underline-offset-2 hover:text-ink">shipping &amp; returns policy</Link>.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Payment screenshot: uploads on pick (to private storage) and keeps the returned name for the order. */
function ProofUpload({ name, error, onUploaded }: { name: string; error?: string; onUploaded: (name: string) => void }) {
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const shown = uploadError || error;

  async function upload(file: File) {
    setBusy(true);
    setUploadError("");
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/payment-proof", { method: "POST", body }).catch(() => null);
    const data: { name?: string; error?: string } | null = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok || !data?.name) return setUploadError(data?.error ?? "Upload failed. Check your connection and try again.");
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    onUploaded(data.name);
  }

  return (
    <div>
      <p className="label" id="paymentProof-label">Payment screenshot</p>
      <div className="flex flex-wrap items-center gap-4">
        {preview && <img src={preview} alt="Your payment screenshot" className="h-24 w-24 rounded-xl bg-white object-cover ring-1 ring-line" />}
        <label className={`btn-outline h-11 cursor-pointer gap-2 px-5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? "Uploading…" : name ? "Change screenshot" : "Upload screenshot"}
          <input
            id="paymentProof"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            className="sr-only"
            aria-labelledby="paymentProof-label"
            aria-invalid={!!shown}
            aria-describedby={shown ? "paymentProof-error" : "paymentProof-hint"}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) upload(file);
            }}
          />
        </label>
        {name && !busy && <span className="text-sm font-semibold text-emerald-700">✓ Uploaded</span>}
      </div>
      <p id="paymentProof-hint" className="mt-1.5 text-xs text-muted">The confirmation screen from your app (JPG or PNG, under 4 MB). Only our team can see it.</p>
      {shown && <p id="paymentProof-error" className="error">{shown}</p>}
    </div>
  );
}
