"use client";

import { createContext, useContext, useRef, useState } from "react";
import { waLink } from "@/lib/config";
import type { Colorway } from "@/lib/colorways";
import { CUSTOM_MAX, PRINT_FONTS, customLabel, fontStyle, stripEmoji, type CustomText } from "@/lib/print";
import { QtyStepper, useCart } from "./cart";
import { ChevronLeft, ChevronRight, WhatsAppIcon } from "./icons";

// Picked colour, shared by the gallery (left column) and the buy box (right column).
const ColorCtx = createContext<{ color: string; setColor: (c: string) => void }>({ color: "", setColor: () => {} });

export function ColorProvider({ initial, children }: { initial: string; children: React.ReactNode }) {
  const [color, setColor] = useState(initial);
  return <ColorCtx.Provider value={{ color, setColor }}>{children}</ColorCtx.Provider>;
}

/** Shows the picked colour's photos, or the default front/back until a colour with photos is picked. */
export function Gallery({ images, colorways, name, badge }: { images: string[]; colorways: Colorway[]; name: string; badge?: string }) {
  const { color } = useContext(ColorCtx);
  const own = colorways.find((c) => c.name === color)?.images;
  const shown = own?.length ? own : images;
  // key resets the slide index to the first photo on colour change
  return <Slides key={shown.join()} images={shown} name={color ? `${name} in ${color}` : name} badge={badge} />;
}

function Slides({ images, name, badge }: { images: string[]; name: string; badge?: string }) {
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const n = images.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  return (
    <div className="lg:sticky lg:top-[141px]">
      <div
        className="relative aspect-square overflow-hidden rounded-card bg-card"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null || n < 2) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(255,255,255,0.85),rgba(255,255,255,0))]" aria-hidden />
        {/* All images stacked; the active one fades in. */}
        {images.map((src, n2) => (
          <img
            key={src}
            src={src}
            alt={n2 === i ? `${name}, image ${i + 1} of ${n}` : ""}
            aria-hidden={n2 !== i}
            loading={n2 === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-contain p-[6%] transition-[opacity,transform] duration-500 ease-(--ease-soft) ${n2 === i ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"}`}
          />
        ))}
        {badge && <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-sale shadow-sm backdrop-blur">{badge}</span>}
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="glass absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink transition-transform hover:scale-105">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className="glass absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink transition-transform hover:scale-105">
              <ChevronRight className="h-5 w-5" />
            </button>
            <p className="glass absolute bottom-3 right-3 rounded-full px-3 py-1 text-xs font-semibold text-ink" aria-hidden>{i + 1} / {n}</p>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="mt-3 flex gap-3" aria-label="Product images">
          {images.map((src, n2) => (
            <li key={src} className="w-20 sm:w-24">
              <button
                type="button"
                onClick={() => setI(n2)}
                aria-label={`Show image ${n2 + 1}`}
                aria-current={n2 === i}
                className={`block w-full overflow-hidden rounded-2xl bg-card p-1.5 transition-[box-shadow,opacity] duration-200 ${n2 === i ? "opacity-100 ring-2 ring-brand-dark ring-offset-2" : "opacity-60 hover:opacity-100"}`}
              >
                <img src={src} alt="" className="aspect-square w-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function BuyBox({ product }: { product: { id: string; slug: string; name: string; price: number; image: string; sizes: string[]; colorways: Colorway[] } }) {
  const { add } = useCart();
  const { color, setColor } = useContext(ColorCtx);
  const [colorError, setColorError] = useState("");
  const [custom, setCustom] = useState<CustomText | null>(null);
  const [customError, setCustomError] = useState("");
  const single = product.sizes.length === 1;
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (product.colorways.length && !color) return setColorError("Please pick a colour first.");
        if (!size) return setError("Please pick a size first.");
        if (custom && !custom.text.trim()) return setCustomError("Type your text, or untick \"Add your own text\".");
        setError("");
        const image = product.colorways.find((c) => c.name === color)?.images[0] || product.image;
        add({ productId: product.id, slug: product.slug, name: product.name, image, price: product.price, size, color, custom: custom ? { ...custom, text: custom.text.trim() } : undefined, quantity: qty });
        setAdded(true);
        setTimeout(() => setAdded(false), 1600);
      }}
    >
      {product.colorways.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-ink">Colour{color && <span className="font-normal text-muted">: {color}</span>}</legend>
          <div className="flex flex-wrap gap-2.5">
            {product.colorways.map((c) => (
              <label key={c.name} className="cursor-pointer" title={c.name}>
                <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => { setColor(c.name); setColorError(""); }} className="peer sr-only" aria-describedby={colorError ? "color-error" : undefined} />
                <span className="sr-only">{c.name}</span>
                <span aria-hidden className="block h-10 w-10 rounded-full ring-1 ring-black/15 ring-offset-2 transition-[box-shadow,transform] duration-200 hover:scale-105 peer-checked:ring-2 peer-checked:ring-brand-dark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink" style={{ backgroundColor: c.hex }} />
              </label>
            ))}
          </div>
          {colorError && <p id="color-error" className="error" role="alert">{colorError}</p>}
        </fieldset>
      )}

      {!single && (
        <fieldset>
          <div className="mb-3 flex items-baseline justify-between">
            <legend className="text-sm font-semibold text-ink">Size{size && <span className="font-normal text-muted">: {size}</span>}</legend>
            <a href="/shipping-returns#exchanges" className="text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline">Wrong size? Free exchange</a>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label key={s} className="cursor-pointer">
                <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setError(""); }} className="peer sr-only" aria-describedby={error ? "size-error" : undefined} />
                <span className="inline-flex h-12 min-w-14 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-[background-color,border-color,box-shadow,transform] duration-200 hover:border-brand peer-checked:border-transparent peer-checked:bg-brand-gradient peer-checked:text-white peer-checked:shadow-[0_8px_20px_-8px_rgba(64,87,147,0.7)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink active:scale-95">
                  {s}
                </span>
              </label>
            ))}
          </div>
          {error && <p id="size-error" className="error" role="alert">{error}</p>}
        </fieldset>
      )}

      <CustomTextPicker value={custom} onChange={(c) => { setCustom(c); setCustomError(""); }} error={customError} />

      <div className="flex gap-3">
        <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(10, n)))} label="Quantity" large />
        <button className="btn h-14 flex-1 text-base shadow-[0_12px_28px_-12px_rgba(64,87,147,0.8)] active:scale-[0.99]" aria-live="polite">
          {added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
      <a
        href={waLink(`Hi Clownery! I want to order ${product.name}${color ? `, colour ${color}` : ""}${size ? `, size ${size}` : ""}${custom?.text.trim() ? `, ${customLabel({ ...custom, text: custom.text.trim() })}` : ""} × ${qty}.`)}
        target="_blank"
        rel="noopener"
        className="btn-outline h-12 w-full gap-2"
      >
        <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> Order on WhatsApp
      </a>
    </form>
  );
}

/** Optional custom text (name, number, inside joke) printed on the item. Emojis are stripped: they can't be printed. */
function CustomTextPicker({ value, onChange, error }: { value: CustomText | null; onChange: (c: CustomText | null) => void; error: string }) {
  const [emojiNote, setEmojiNote] = useState(false);
  const font = PRINT_FONTS.find((f) => f.id === value?.font) ?? PRINT_FONTS[0];
  const chip = "chip h-9 px-4";

  return (
    <fieldset className="rounded-2xl border border-line p-4">
      <legend className="sr-only">Custom text</legend>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked ? { text: "", font: "clownery", side: "front" } : null)}
          className="mt-0.5 h-5 w-5 accent-[#405793]"
        />
        <span>
          <span className="block text-sm font-semibold text-ink">Add your own text</span>
          <span className="block text-xs text-muted">Your name, a number or an inside joke, printed on your piece.</span>
        </span>
      </label>

      {value && (
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="custom-text" className="label">Your text</label>
            <input
              id="custom-text"
              value={value.text}
              maxLength={CUSTOM_MAX}
              autoComplete="off"
              placeholder="e.g. ZOHAIB 10"
              dir="auto"
              aria-invalid={!!error}
              aria-describedby={error ? "custom-error" : undefined}
              onChange={(e) => {
                const clean = stripEmoji(e.target.value);
                setEmojiNote(clean !== e.target.value);
                onChange({ ...value, text: clean });
              }}
              className="input"
            />
            {emojiNote && <p className="error" role="alert">Emojis can&apos;t be printed, so we removed them.</p>}
            {error && <p id="custom-error" className="error" role="alert">{error}</p>}
            <p className="mt-1.5 flex justify-between text-xs text-muted"><span>One line. No emojis.</span><span aria-live="polite">{value.text.length}/{CUSTOM_MAX}</span></p>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink">Font</p>
            <div className="flex flex-wrap gap-2">
              {PRINT_FONTS.map((f) => (
                <button key={f.id} type="button" aria-pressed={value.font === f.id} onClick={() => onChange({ ...value, font: f.id })} className={chip} style={fontStyle(f)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink">Placement</p>
            <div className="flex gap-2">
              {(["front", "back"] as const).map((side) => (
                <button key={side} type="button" aria-pressed={value.side === side} onClick={() => onChange({ ...value, side })} className={`${chip} capitalize`}>{side}</button>
              ))}
            </div>
          </div>
          <p aria-hidden className="overflow-hidden text-ellipsis whitespace-nowrap rounded-xl bg-navy px-4 py-5 text-center text-2xl text-white" style={fontStyle(font)}>
            {value.text.trim() || "Your text"}
          </p>
        </div>
      )}
    </fieldset>
  );
}
