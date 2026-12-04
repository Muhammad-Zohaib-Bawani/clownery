"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { placeOrder } from "@/app/actions";
import { TotalsTable, useCart } from "@/components/cart";
import { formatPrice } from "@/lib/config";
import { checkoutSchema, fieldErrors, type CheckoutField, type CheckoutInput } from "@/lib/validation";

const FIELDS: { name: CheckoutField; label: string; type?: string; auto?: string; optional?: boolean; wide?: boolean; textarea?: boolean }[] = [
  { name: "fullName", label: "Full name", auto: "name", wide: true },
  { name: "email", label: "Email", type: "email", auto: "email" },
  { name: "phone", label: "Phone", type: "tel", auto: "tel" },
  { name: "address1", label: "Address line 1", auto: "address-line1", wide: true },
  { name: "address2", label: "Address line 2", auto: "address-line2", optional: true, wide: true },
  { name: "city", label: "City", auto: "address-level2" },
  { name: "province", label: "Province / State", auto: "address-level1" },
  { name: "postalCode", label: "Postal code", auto: "postal-code" },
  { name: "country", label: "Country", auto: "country-name" },
  { name: "notes", label: "Order notes", optional: true, wide: true, textarea: true },
];

const EMPTY: CheckoutInput = { fullName: "", email: "", phone: "", address1: "", address2: "", city: "", province: "", postalCode: "", country: "Pakistan", notes: "" };

export default function CheckoutPage() {
  const { lines, ready, promo, clear } = useCart();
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
        items: lines.map((l) => ({ productId: l.productId, size: l.size, quantity: l.quantity })),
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

  if (!ready) return <div className="container-x py-16"><div className="h-64 animate-pulse bg-neutral-100" aria-busy="true" aria-label="Loading checkout" /></div>;

  if (lines.length === 0 && !pending)
    return (
      <div className="container-x py-16 text-center">
        <h1 className="h-section">Your cart is empty.</h1>
        <Link href="/shop" className="btn mt-6">Back to the shop</Link>
      </div>
    );

  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="h-display">Checkout</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-10">
          <fieldset>
            <legend className="mb-6 text-2xl font-normal">Delivery details</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              {FIELDS.map((f) => {
                const err = errors[f.name];
                const common = {
                  id: f.name,
                  name: f.name,
                  value: values[f.name] ?? "",
                  autoComplete: f.auto,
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
                      {f.label} {f.optional && <span className="font-normal normal-case tracking-normal text-neutral-500">(optional)</span>}
                    </label>
                    {f.textarea ? <textarea rows={3} {...common} /> : <input type={f.type ?? "text"} {...common} />}
                    {err && <p id={`${f.name}-error`} className="error">{err}</p>}
                  </div>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-4 text-2xl font-normal">Payment</legend>
            <label className="flex items-start gap-4 border-[3px] border-black bg-neutral-100 p-4">
              <input type="radio" name="payment" value="COD" checked readOnly className="mt-1 h-5 w-5 accent-black" />
              <span>
                <span className="block font-normal">Cash on Delivery</span>
                <span className="block text-neutral-700">Pay in cash when your order arrives.</span>
              </span>
            </label>
          </fieldset>

          {formError && (
            <p role="alert" className="border-[3px] border-black bg-black p-4 font-medium text-white">{formError}</p>
          )}
          <button className="btn w-full py-4 text-base" disabled={pending}>
            {pending ? "Placing order…" : "Place order"}
          </button>
        </form>

        <aside className="h-fit space-y-6 border-[3px] border-black p-6 lg:sticky lg:top-24" aria-label="Order summary">
          <h2 className="text-2xl font-normal">Order summary</h2>
          <ul className="divide-y-2 divide-neutral-200">
            {lines.map((l) => (
              <li key={l.productId + l.size} className="flex gap-3 py-3">
                <img src={l.image} alt="" className="h-16 w-14 border-2 border-black object-cover" />
                <div className="flex-1 text-sm">
                  <p className="font-normal">{l.name}</p>
                  <p className="text-neutral-600">Size {l.size} × {l.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatPrice(l.price * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <TotalsTable />
          <Link href="/cart" className="block text-center text-sm font-medium underline">Edit cart or promo code</Link>
        </aside>
      </div>
    </div>
  );
}
