"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { applyPromo, refreshCart } from "@/app/actions";
import { FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE, formatPrice } from "@/lib/config";
import { computeTotals } from "@/lib/pricing";
import { customLabel, designLabel, type CustomText, type TeeDesign } from "@/lib/print";
import { TeeThumb } from "./tee-thumb";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number; // display only; the server recomputes from the database
  size: string;
  color?: string; // "" or missing for products without colours (and carts saved before colours existed)
  custom?: CustomText; // optional custom text printed on the item
  design?: TeeDesign; // only on custom tees from /make-your-tee
  quantity: number;
};

/** Same product, size, colour, custom text and design = same cart line. */
export const lineKey = (l: CartLine) => `${l.productId}|${l.size}|${l.color ?? ""}|${l.custom ? JSON.stringify(l.custom) : ""}|${l.design ? JSON.stringify(l.design) : ""}`;
const same = (a: CartLine, b: CartLine) => lineKey(a) === lineKey(b);
type Promo = { code: string; percent: number } | null;

type CartCtx = {
  lines: CartLine[];
  promo: Promo;
  ready: boolean;
  count: number;
  totals: ReturnType<typeof computeTotals>;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: CartLine) => void;
  setQty: (line: CartLine, qty: number) => void;
  remove: (line: CartLine) => void;
  clear: () => void;
  setPromo: (p: Promo) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "clownery-cart-v1";

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be inside CartProvider");
  return c;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [promo, setPromo] = useState<Promo>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  // Load from localStorage, then sync names/prices with the server and drop products that no longer exist.
  useEffect(() => {
    let saved: { lines?: CartLine[]; promo?: Promo } = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {}
    const initial = Array.isArray(saved.lines) ? saved.lines : [];
    setLines(initial);
    setPromo(saved.promo ?? null);
    setReady(true);
    if (initial.length) {
      refreshCart(initial.map((l) => l.productId))
        .then((fresh) =>
          setLines((cur) =>
            // a coloured line keeps its colour's photo
            cur.filter((l) => fresh[l.productId]).map((l) => ({ ...l, ...fresh[l.productId], image: l.color ? l.image : fresh[l.productId].image })),
          ),
        )
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ lines, promo }));
  }, [lines, promo, ready]);

  const add = useCallback((line: CartLine) => {
    setLines((cur) => {
      const i = cur.findIndex((l) => same(l, line));
      if (i === -1) return [...cur, { ...line, quantity: Math.min(line.quantity, MAX_QTY_PER_LINE) }];
      const next = [...cur];
      next[i] = { ...next[i], quantity: Math.min(next[i].quantity + line.quantity, MAX_QTY_PER_LINE) };
      return next;
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((line: CartLine, qty: number) => {
    const q = Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.floor(qty) || 1));
    setLines((cur) => cur.map((l) => (same(l, line) ? { ...l, quantity: q } : l)));
  }, []);

  const remove = useCallback((line: CartLine) => {
    setLines((cur) => cur.filter((l) => !same(l, line)));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setPromo(null);
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      promo,
      ready,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      setPromo,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      totals: computeTotals(lines, promo?.percent ?? 0),
    }),
    [lines, promo, ready, open, add, setQty, remove, clear],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <CartDrawer />
    </Ctx.Provider>
  );
}

function CartDrawer() {
  const { open, setOpen, lines, totals } = useCart();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  // Close on navigation.
  useEffect(() => setOpen(false), [pathname, setOpen]);

  useEffect(() => {
    if (!open) return;
    prevFocus.current = document.activeElement as HTMLElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prevFocus.current?.focus();
    };
  }, [open, setOpen]);

  return (
    <div className={open ? "fixed inset-0 z-50" : "pointer-events-none fixed inset-0 z-50"} aria-hidden={!open} inert={!open}>
      <div
        className={`absolute inset-0 bg-navy/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col bg-white shadow-[-24px_0_60px_-20px_rgba(23,18,53,0.35)] transition-transform duration-[400ms] ease-(--ease-soft) sm:bottom-3 sm:right-3 sm:top-3 sm:rounded-3xl ${open ? "translate-x-0" : "translate-x-[105%]"}`}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-[-0.02em] text-ink">Your cart{lines.length > 0 && <span className="ml-2 font-sans text-sm font-semibold normal-case text-muted">({lines.reduce((n, l) => n + l.quantity, 0)})</span>}</h2>
          <button ref={closeRef} type="button" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-bone text-xl leading-none text-ink transition-colors hover:bg-line" aria-label="Close cart">
            ×
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="font-display text-xl font-extrabold uppercase text-ink">Nothing here yet</p>
            <p className="text-sm text-muted">Your jaib is safe. For now.</p>
            <Link href="/shop" className="btn">Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="px-5"><FreeShippingNote subtotal={totals.subtotal} /></div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <CartLines compact />
            </div>
            <div className="space-y-3 border-t border-line p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-ink">Subtotal</span>
                <span className="font-card text-2xl font-black text-navy">{formatPrice(totals.subtotal)}</span>
              </div>
              <p className="text-xs text-muted">Cash on Delivery. Shipping and promo codes at checkout.</p>
              <div className="grid grid-cols-[auto_1fr] gap-2">
                <Link href="/cart" className="btn-outline px-5">View cart</Link>
                <Link href="/checkout" className="btn">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function FreeShippingNote({ subtotal }: { subtotal: number }) {
  const left = FREE_SHIPPING_THRESHOLD - subtotal;
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  return (
    <div className="soft px-4 py-3">
      <p className="text-xs font-semibold text-ink">
        {left > 0 ? <>Add <span className="text-brand-dark">{formatPrice(left)}</span> more for free delivery</> : "You've unlocked free delivery 🎉"}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
        <div className="h-full rounded-full bg-brand-gradient transition-[width] duration-500 ease-(--ease-soft)" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, remove } = useCart();
  return (
    <ul className="space-y-3">
      {lines.map((l) => (
        <li key={lineKey(l)} className="flex gap-4 rounded-2xl p-1">
          <Link href={lineHref(l)} className="shrink-0 overflow-hidden rounded-2xl bg-card p-1.5">
            {l.design ? <TeeThumb color={l.color} className={compact ? "h-20 w-20" : "h-28 w-28"} /> : <img src={l.image} alt="" className={compact ? "h-20 w-20 object-contain" : "h-28 w-28 object-contain"} />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <Link href={lineHref(l)} className="line-clamp-2 font-card text-[15px] font-semibold leading-tight text-navy hover:underline">{l.name}</Link>
                <p className="mt-0.5 text-xs text-muted">{variantLabel(l)}</p>
              </div>
              <p className="shrink-0 font-card font-black text-navy">{formatPrice(l.price * l.quantity)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <QtyStepper value={l.quantity} onChange={(q) => setQty(l, q)} label={`Quantity for ${l.name}, ${variantLabel(l)}`} />
              <button type="button" onClick={() => remove(l)} className="rounded-full px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-red-50 hover:text-sale">
                Remove<span className="sr-only"> {l.name}</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

const lineHref = (l: CartLine) => (l.design ? `/${l.slug}` : `/product/${l.slug}`);

/** "Black · Size M · Front text: "ALI" (Marker)" */
export const variantLabel = (l: { size: string; color?: string; custom?: CustomText; design?: TeeDesign }) => [l.color, `Size ${l.size}`, l.custom && customLabel(l.custom), l.design && designLabel(l.design)].filter(Boolean).join(" · ");

export function QtyStepper({ value, onChange, label, large = false }: { value: number; onChange: (n: number) => void; label: string; large?: boolean }) {
  const b = `${large ? "w-11" : "w-8"} flex items-center justify-center rounded-full text-lg text-ink transition-colors hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent`;
  return (
    <div className={`inline-flex items-center rounded-full bg-bone p-1 ${large ? "h-14" : "h-9"}`} role="group" aria-label={label}>
      <button type="button" className={`${b} h-full`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">−</button>
      <span className={`${large ? "w-8" : "w-7"} text-center text-sm font-semibold`} aria-live="polite">{value}</span>
      <button type="button" className={`${b} h-full`} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY_PER_LINE} aria-label="Increase quantity">+</button>
    </div>
  );
}

export function PromoForm() {
  const { promo, setPromo } = useCart();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, setPending] = useState(false);

  if (promo)
    return (
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-medium text-ink">
        <span>Code {promo.code} applied: {promo.percent}% off</span>
        <button type="button" className="text-xs font-semibold text-muted underline-offset-4 hover:text-sale hover:underline" onClick={() => setPromo(null)}>Remove</button>
      </div>
    );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!code.trim()) return setMsg("Enter a promo code.");
        setPending(true);
        const res = await applyPromo(code).catch(() => null);
        setPending(false);
        if (res?.percent) {
          setPromo(res);
          setMsg("");
          setCode("");
        } else setMsg("That code is not valid. Nice try, though.");
      }}
    >
      <label htmlFor="promo" className="label">Promo code</label>
      <div className="flex gap-2">
        <input id="promo" className="input" value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={!!msg} aria-describedby={msg ? "promo-err" : undefined} maxLength={20} />
        <button className="btn-outline px-4" disabled={pending}>{pending ? "…" : "Apply"}</button>
      </div>
      {msg && <p id="promo-err" className="error" role="alert">{msg}</p>}
    </form>
  );
}

export function TotalsTable() {
  const { totals, promo } = useCart();
  return (
    <dl className="space-y-2">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
      {totals.discount > 0 && (
        <div className="flex justify-between"><dt>Discount ({promo?.code})</dt><dd>−{formatPrice(totals.discount)}</dd></div>
      )}
      <div className="flex justify-between"><dt>Shipping</dt><dd>{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-ink"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
    </dl>
  );
}
