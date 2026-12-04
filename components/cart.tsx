"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { applyPromo, refreshCart } from "@/app/actions";
import { FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE, formatPrice } from "@/lib/config";
import { computeTotals } from "@/lib/pricing";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number; // display only; the server recomputes from the database
  size: string;
  quantity: number;
};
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
  setQty: (productId: string, size: string, qty: number) => void;
  remove: (productId: string, size: string) => void;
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
            cur.filter((l) => fresh[l.productId]).map((l) => ({ ...l, ...fresh[l.productId] })),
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
      const i = cur.findIndex((l) => l.productId === line.productId && l.size === line.size);
      if (i === -1) return [...cur, { ...line, quantity: Math.min(line.quantity, MAX_QTY_PER_LINE) }];
      const next = [...cur];
      next[i] = { ...next[i], quantity: Math.min(next[i].quantity + line.quantity, MAX_QTY_PER_LINE) };
      return next;
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((productId: string, size: string, qty: number) => {
    const q = Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.floor(qty) || 1));
    setLines((cur) => cur.map((l) => (l.productId === productId && l.size === size ? { ...l, quantity: q } : l)));
  }, []);

  const remove = useCallback((productId: string, size: string) => {
    setLines((cur) => cur.filter((l) => !(l.productId === productId && l.size === size)));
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
        className={`absolute inset-0 bg-black/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-[3px] border-black bg-white transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b-[3px] border-black p-4">
          <h2 className="text-2xl font-normal">Your cart</h2>
          <button ref={closeRef} type="button" onClick={() => setOpen(false)} className="px-2 text-3xl font-normal leading-none" aria-label="Close cart">
            ×
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-xl font-normal">Nothing here but tumbleweed.</p>
            <Link href="/shop" className="btn">Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4">
              <CartLines compact />
            </div>
            <div className="space-y-3 border-t-[3px] border-black p-4">
              <FreeShippingNote subtotal={totals.subtotal} />
              <div className="flex justify-between text-lg font-normal">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" className="btn-outline">View cart</Link>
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
  return (
    <p className="bg-neutral-100 px-3 py-2 text-sm font-medium">
      {left > 0 ? `Add ${formatPrice(left)} more for free delivery.` : "You've unlocked free delivery. Honk honk."}
    </p>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, remove } = useCart();
  return (
    <ul className="divide-y-2 divide-black">
      {lines.map((l) => (
        <li key={l.productId + l.size} className="flex gap-4 py-4 first:pt-0">
          <Link href={`/product/${l.slug}`} className="shrink-0 border-2 border-black">
            <img src={l.image} alt="" className={compact ? "h-24 w-20 object-cover" : "h-32 w-28 object-cover"} />
          </Link>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex justify-between gap-2">
              <div>
                <Link href={`/product/${l.slug}`} className="font-normal hover:underline">{l.name}</Link>
                <p className="text-sm text-neutral-600">Size: {l.size}</p>
              </div>
              <p className="font-medium">{formatPrice(l.price * l.quantity)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <QtyStepper
                value={l.quantity}
                onChange={(q) => setQty(l.productId, l.size, q)}
                label={`Quantity for ${l.name}, size ${l.size}`}
              />
              <button type="button" onClick={() => remove(l.productId, l.size)} className="text-sm font-medium underline underline-offset-4">
                Remove<span className="sr-only"> {l.name}</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function QtyStepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex border-2 border-black" role="group" aria-label={label}>
      <button type="button" className="w-9 font-normal hover:bg-black hover:text-white disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        −
      </button>
      <span className="w-10 py-1 text-center font-medium" aria-live="polite">{value}</span>
      <button type="button" className="w-9 font-normal hover:bg-black hover:text-white disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY_PER_LINE} aria-label="Increase quantity">
        +
      </button>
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
      <div className="flex items-center justify-between bg-neutral-100 px-3 py-2 text-sm font-medium">
        <span>Code {promo.code} applied: {promo.percent}% off</span>
        <button type="button" className="underline" onClick={() => setPromo(null)}>Remove</button>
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
      <div className="flex justify-between border-t-[3px] border-black pt-2 text-xl font-normal"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
    </dl>
  );
}
