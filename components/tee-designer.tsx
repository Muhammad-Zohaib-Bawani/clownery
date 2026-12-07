"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/lib/config";
import { WhatsAppIcon } from "./icons";

const TEES = [
  { name: "White", hex: "#f4f4f4" },
  { name: "Black", hex: "#1a1a1a" },
  { name: "Sky", hex: "#9fb8f5" },
  { name: "Olive", hex: "#5b6148" },
  { name: "Sand", hex: "#d9c7a7" },
  { name: "Maroon", hex: "#6b1f2a" },
];
const INKS = [
  { name: "White", hex: "#ffffff" },
  { name: "Black", hex: "#111111" },
  { name: "Red", hex: "#e23b3b" },
  { name: "Blue", hex: "#405793" },
  { name: "Sky", hex: "#9fb8f5" },
  { name: "Yellow", hex: "#f5c518" },
  { name: "Sand", hex: "#e9dcc2" },
];
const SIZES = ["S", "M", "L", "XL"];
const TEXT_SIZES = [
  { label: "S", cqw: 4.2 },
  { label: "M", cqw: 6 },
  { label: "L", cqw: 8 },
];
const BASE = { front: "/images/brand/blank-tee-front.png", back: "/images/brand/blank-tee-back.png" };
const MAX = 40;
const KEY = "clownery-tee-design-v1";

type Side = "front" | "back";
type Print = { text: string; ink: string; size: number };
type Design = { tee: string; shirtSize: string; front: Print; back: Print };

const DEFAULT: Design = {
  tee: "#f4f4f4",
  shirtSize: SIZES[0],
  front: { text: "", ink: "#111111", size: 1 },
  back: { text: "", ink: "#111111", size: 1 },
};

const isUrdu = (s: string) => /[؀-ۿݐ-ݿ]/.test(s);
const nameOf = (list: { name: string; hex: string }[], hex: string) => list.find((c) => c.hex === hex)?.name ?? hex;

/** Tee photo tinted with CSS: colour masked to the shirt shape, photo multiplied on top for real folds. */
function Shirt({ side, design, className = "" }: { side: Side; design: Design; className?: string }) {
  const p = design[side];
  const urdu = isUrdu(p.text);
  const mask = { maskImage: `url(${BASE[side]})`, WebkitMaskImage: `url(${BASE[side]})` };
  return (
    <div className={`relative aspect-square [container-type:inline-size] ${className}`}>
      <div className="absolute inset-0 [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] transition-colors duration-300" style={{ ...mask, backgroundColor: design.tee }} />
      <img src={BASE[side]} alt="" className="absolute inset-0 h-full w-full object-contain mix-blend-multiply" />
      {p.text && (
        <p
          dir={urdu ? "rtl" : "ltr"}
          className={`absolute left-1/2 top-[25%] w-[44%] -translate-x-1/2 whitespace-pre-line break-words text-center ${urdu ? "leading-[1.9]" : "uppercase leading-[1.02]"}`}
          style={{
            color: p.ink,
            fontFamily: urdu ? '"Sameer AA", "Noto Nastaliq Urdu", serif' : '"Aqira", "Unbounded Variable", sans-serif',
            fontWeight: urdu ? 700 : 800,
            fontSize: `${TEXT_SIZES[p.size].cqw * (urdu ? 0.85 : 1)}cqw`,
            textShadow: "0 0 0.5px rgba(0,0,0,0.15)",
          }}
        >
          {p.text}
        </p>
      )}
    </div>
  );
}

function Swatch({ hex, name, selected, onClick }: { hex: string; name: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={name}
      title={name}
      className={`h-9 w-9 rounded-full ring-1 sm:h-10 sm:w-10 ring-black/10 transition-[transform,box-shadow] duration-200 hover:scale-105 ${selected ? "ring-2 ring-brand-dark ring-offset-2" : ""}`}
      style={{ backgroundColor: hex }}
    />
  );
}

export function TeeDesigner() {
  const [design, setDesign] = useState<Design>(DEFAULT);
  const [side, setSide] = useState<Side>("front");
  const [loaded, setLoaded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  // Keep the design across visits.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved?.front && saved?.back) setDesign({ ...DEFAULT, ...saved, shirtSize: saved.shirtSize || DEFAULT.shirtSize });
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(design));
  }, [design, loaded]);

  const p = design[side];
  const setPrint = (patch: Partial<Print>) => setDesign((d) => ({ ...d, [side]: { ...d[side], ...patch } }));
  const hasText = design.front.text.trim() || design.back.text.trim();

  const describe = (s: Side) => {
    const x = design[s];
    return x.text.trim() ? `"${x.text.trim()}" in ${nameOf(INKS, x.ink)}, size ${TEXT_SIZES[x.size].label}` : "blank";
  };
  const message = [
    "Hi Clownery! I want to order a custom tee:",
    `Tee colour: ${nameOf(TEES, design.tee)}`,
    `Size: ${design.shirtSize}`,
    `Front: ${describe("front")}`,
    `Back: ${describe("back")}`,
  ].join("\n");

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      {/* Preview */}
      <div className="lg:sticky lg:top-[141px] lg:self-start">
        <div className="relative overflow-hidden rounded-card bg-card p-4 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(255,255,255,0.85),rgba(255,255,255,0))]" aria-hidden />
          <div className="glass relative z-10 mx-auto mb-2 flex w-fit rounded-full p-1" role="group" aria-label="Side">
            {(["front", "back"] as Side[]).map((s) => (
              <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s} className="rounded-full px-5 py-2 text-sm font-semibold capitalize text-ink transition-colors aria-pressed:bg-brand-gradient aria-pressed:text-white">
                {s}
              </button>
            ))}
          </div>
          <div role="img" aria-label={`Preview of the ${side}: ${describe(side)} on a ${nameOf(TEES, design.tee)} tee`}>
            <Shirt side={side} design={design} className="relative mx-auto max-w-[520px]" />
          </div>
        </div>
        {/* Both sides at a glance */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          {(["front", "back"] as Side[]).map((s) => (
            <button key={s} type="button" onClick={() => setSide(s)} aria-label={`Edit ${s}`} className={`rounded-2xl bg-card/70 p-2 transition-[box-shadow,opacity] ${side === s ? "ring-2 ring-brand-dark ring-offset-2" : "opacity-70 hover:opacity-100"}`}>
              <Shirt side={s} design={design} className="mx-auto max-w-[120px]" />
              <span className="mt-1 block text-xs font-semibold capitalize text-ink">{s}{design[s].text.trim() ? "" : " (blank)"}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-6">
        <section aria-labelledby="tee-h">
          <h2 id="tee-h" className="mb-3 text-sm font-semibold text-ink">1. T-shirt colour <span className="font-normal text-muted">· {nameOf(TEES, design.tee)}</span></h2>
          <div className="flex flex-wrap gap-3">
            {TEES.map((t) => <Swatch key={t.hex} {...t} selected={design.tee === t.hex} onClick={() => setDesign((d) => ({ ...d, tee: t.hex }))} />)}
          </div>
        </section>

        <section aria-labelledby="text-h" className="soft space-y-5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="text-h" className="text-sm font-semibold text-ink">2. Text on the <span className="capitalize">{side}</span></h2>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-muted">{isUrdu(p.text) ? "Urdu font" : "English font"}</span>
          </div>
          <div>
            <label htmlFor="tee-text" className="sr-only">Text for the {side}</label>
            <textarea
              id="tee-text"
              rows={2}
              maxLength={MAX}
              value={p.text}
              onChange={(e) => setPrint({ text: e.target.value.split("\n").slice(0, 3).join("\n") })}
              placeholder={side === "front" ? "e.g. MAIN TOU CHILL HUN or مزے کرو جاؤ" : "Add text for the back"}
              dir="auto"
              className="input h-auto resize-none bg-white py-3"
            />
            <p className="mt-1.5 flex justify-between text-xs text-muted">
              <span>English or Urdu. Up to 3 lines.</span>
              <span aria-live="polite">{p.text.length}/{MAX}</span>
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink">Text colour: <span className="font-normal text-muted">{nameOf(INKS, p.ink)}</span></p>
            <div className="flex flex-wrap gap-2.5">
              {INKS.map((c) => <Swatch key={c.hex} {...c} selected={p.ink === c.hex} onClick={() => setPrint({ ink: c.hex })} />)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink">Text size</p>
            <div className="flex gap-2">
              {TEXT_SIZES.map((t, i) => (
                <button key={t.label} type="button" aria-pressed={p.size === i} onClick={() => setPrint({ size: i })} className="chip h-9 w-12 justify-center px-0">{t.label}</button>
              ))}
            </div>
          </div>
          {p.text && (
            <button type="button" onClick={() => setPrint({ text: "" })} className="text-xs font-semibold text-muted underline-offset-4 hover:text-sale hover:underline">
              Clear {side} text
            </button>
          )}
        </section>

        <section aria-labelledby="size-h">
          <h2 id="size-h" className="mb-3 text-sm font-semibold text-ink">3. Shirt size</h2>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={design.shirtSize === s}
                onClick={() => { setDesign((d) => ({ ...d, shirtSize: s })); setSizeError(false); }}
                className="inline-flex h-12 min-w-14 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-[background-color,border-color,box-shadow] duration-200 hover:border-brand aria-pressed:border-transparent aria-pressed:bg-brand-gradient aria-pressed:text-white aria-pressed:shadow-[0_8px_20px_-8px_rgba(64,87,147,0.7)]"
              >
                {s}
              </button>
            ))}
          </div>
          {sizeError && <p className="error" role="alert">Please pick a shirt size.</p>}
        </section>

        <div className="space-y-2">
          <a
            href={design.shirtSize && hasText ? waLink(message) : undefined}
            target="_blank"
            rel="noopener"
            role="button"
            aria-disabled={!hasText}
            onClick={(e) => {
              if (!hasText) return e.preventDefault();
              if (!design.shirtSize) { e.preventDefault(); setSizeError(true); }
            }}
            className={`btn h-14 w-full gap-2 text-base shadow-[0_12px_28px_-12px_rgba(64,87,147,0.8)] ${hasText ? "" : "pointer-events-none opacity-50"}`}
          >
            <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
          </a>
          <p className="text-center text-xs text-muted">
            {hasText ? "We confirm the price and print preview with you on WhatsApp. Cash on Delivery." : "Add some text to the front or back to order."}
          </p>
        </div>
      </div>
    </div>
  );
}
