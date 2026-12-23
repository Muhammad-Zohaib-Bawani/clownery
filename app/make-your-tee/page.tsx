import type { Metadata } from "next";
import { existsSync } from "node:fs";
import path from "node:path";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "@fontsource/noto-nastaliq-urdu/700.css";
import "@/lib/print-fonts";
import { TeeDesigner } from "@/components/tee-designer";

export const metadata: Metadata = {
  title: "Make your own tee",
  description: "Design your own Clownery tee. Add English or Urdu text to the front and back, pick colours and order on WhatsApp. Cash on Delivery.",
  alternates: { canonical: "/make-your-tee" },
};

// Brand fonts: drop the licensed files into public/fonts/ with these names and they are used automatically.
// Until then the designer falls back to Unbounded (English) and Noto Nastaliq Urdu (Urdu).
const FONT_FILES = [
  { family: "Aqira", base: "aqira" },
  { family: "Sameer AA", base: "sameer-aa" },
];
const FORMATS = [["woff2", "woff2"], ["woff", "woff"], ["ttf", "truetype"], ["otf", "opentype"]];

// Runs at build time (static page), when public/ is available.
function fontFaces() {
  return FONT_FILES.flatMap(({ family, base }) => {
    const hit = FORMATS.find(([ext]) => existsSync(path.join(process.cwd(), "public", "fonts", `${base}.${ext}`)));
    return hit ? [`@font-face{font-family:"${family}";src:url(/fonts/${base}.${hit[0]}) format("${hit[1]}");font-display:swap;}`] : [];
  }).join("");
}

export default function MakeYourTee() {
  const css = fontFaces();
  return (
    <div className="pb-4">
      {css && <style>{css}</style>}
      <header className="bg-gradient-to-b from-white to-sky/50">
        <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 text-center sm:px-[45px] sm:pb-10 sm:pt-12">
          <h1 className="font-display text-[26px] font-extrabold uppercase sm:text-3xl leading-[0.9] tracking-[-0.02em] text-ink sm:text-5xl">
            Make your own tee <span className="align-middle text-[0.6em]" aria-hidden>✍️</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted sm:text-base">
            Your words, front and back, in English or Urdu. Design it here, order on WhatsApp.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-10">
        <TeeDesigner />
      </div>
    </div>
  );
}
