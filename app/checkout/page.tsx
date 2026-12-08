"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { placeOrder } from "@/app/actions";
import { FreeShippingNote, TotalsTable, useCart, variantLabel } from "@/components/cart";
import { formatPrice } from "@/lib/config";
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

const EMPTY: CheckoutInput = { fullName: "", email: "", phone: "", address1: "", address2: "", city: "", province: "", postalCode: "", country: "Pakistan", notes: "" };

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

export default function CheckoutPage() {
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
    const first = FIELDS.find((f) => errs[f.name]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
  };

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
        items: lines.map((l) => ({ productId: l.productId, size: l.size, color: l.color ?? "", quantity: l.quantity })),
        promoCode: promo?.code,
      });
      if (res.ok) {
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
        <p className="mt-3 text-sm text-muted">Cash on Delivery. Pay when it arrives, no card needed.</p>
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
              <li key={`${l.productId}|${l.size}|${l.color ?? ""}`} className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img src={l.image} alt="" className="h-16 w-16 rounded-2xl bg-card object-contain p-1" />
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
            <Step n={3} title="Payment" sub="No advance payment. Pay the rider in cash." />
            <label className="clear-both flex cursor-pointer items-start gap-4 rounded-2xl border-2 border-brand-dark bg-sky/25 p-4">
              <input type="radio" name="payment" value="COD" checked readOnly className="mt-0.5 h-5 w-5 accent-[#405793]" />
              <span className="flex-1">
                <span className="block font-semibold text-ink">Cash on Delivery</span>
                <span className="mt-0.5 block text-sm text-muted">Pay in cash when your order arrives. Free 7-day size exchange.</span>
              </span>
              <span className="text-2xl leading-none" aria-hidden>💵</span>
            </label>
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
