import type { CSSProperties } from "react";

// Custom text printing, shared by product pages, /make-your-tee and order validation. Pure: safe on client and server.

/** Fonts customers can pick. Their CSS is loaded by importing "@/lib/print-fonts" in the page that shows them. */
export const PRINT_FONTS = [
  // Same look as the slogan tees: heavy, extra-wide. Uses the licensed Aqira file when present in public/fonts.
  { id: "clownery", label: "Clownery", css: '"Aqira", "Archivo Variable", sans-serif', weight: 800, wdth: 125 },
  { id: "marker", label: "Marker", css: '"Permanent Marker", cursive', weight: 400 },
  { id: "condensed", label: "Condensed", css: '"Bebas Neue", sans-serif', weight: 400 },
  { id: "clean", label: "Clean", css: '"Montserrat Variable", sans-serif', weight: 700 },
] as const;
export type PrintFontId = (typeof PRINT_FONTS)[number]["id"];

export const fontStyle = (f: (typeof PRINT_FONTS)[number]): CSSProperties => ({
  fontFamily: f.css,
  fontWeight: f.weight,
  fontVariationSettings: "wdth" in f ? `"wdth" ${f.wdth}` : undefined,
});

/** Emojis can't be screen-printed: strip them, plus the joiners / variation selectors they leave behind. */
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]/gu;
export const stripEmoji = (s: string) => s.replace(EMOJI, "");

/** Custom text on a product (one line). */
export const CUSTOM_MAX = 30;
export type CustomText = { text: string; font: PrintFontId; side: "front" | "back" };
export const customLabel = (c: CustomText) =>
  `${c.side === "back" ? "Back" : "Front"} text: "${c.text}" (${PRINT_FONTS.find((f) => f.id === c.font)?.label ?? c.font})`;

// Make your own tee (/make-your-tee). Not a database product: price, colours and sizes live here and placeOrder checks against them.
export const CUSTOM_TEE = { id: "custom-tee", slug: "make-your-tee", name: "Custom tee", price: 1399, image: "/images/brand/blank-tee-front.png" };
export const TEES = [
  { name: "White", hex: "#f4f4f4" },
  { name: "Black", hex: "#1a1a1a" },
  { name: "Sky", hex: "#9fb8f5" },
  { name: "Olive", hex: "#5b6148" },
  { name: "Sand", hex: "#d9c7a7" },
  { name: "Maroon", hex: "#6b1f2a" },
];
export const INKS = [
  { name: "White", hex: "#ffffff" },
  { name: "Black", hex: "#111111" },
  { name: "Red", hex: "#e23b3b" },
  { name: "Blue", hex: "#405793" },
  { name: "Sky", hex: "#9fb8f5" },
  { name: "Yellow", hex: "#f5c518" },
  { name: "Sand", hex: "#e9dcc2" },
];
export const TEE_SIZES = ["S", "M", "L", "XL"];
export const TEXT_SIZES = [
  { label: "S", cqw: 4.2 },
  { label: "M", cqw: 6 },
  { label: "L", cqw: 8 },
];
export const ALIGNS = ["left", "center", "right"] as const;
export const POS = { min: 15, max: 55 }; // text block top edge, % of the shirt image
export const TEE_TEXT_MAX = 40;
export type TeePrint = { text: string; ink: string; size: number; font: number; caps: boolean; italic: boolean; align: (typeof ALIGNS)[number]; y: number };
export type TeeDesign = { front: TeePrint; back: TeePrint };

export const isUrdu = (s: string) => /[\u0600-\u06FF\u0750-\u077F]/.test(s);
export const nameOf = (list: { name: string; hex: string }[], hex: string) => list.find((c) => c.hex === hex)?.name ?? hex;

/** One side of a custom tee in words, with everything needed to print it. */
export function describePrint(x: TeePrint) {
  const text = x.text.trim();
  if (!text) return "blank";
  const style = isUrdu(text) ? "Urdu font" : [`${(PRINT_FONTS[x.font] ?? PRINT_FONTS[0]).label} font`, x.caps ? "CAPS" : "", x.italic ? "italic" : ""].filter(Boolean).join(" ");
  return `"${text.replace(/\n/g, " / ")}" in ${nameOf(INKS, x.ink)}, size ${TEXT_SIZES[x.size]?.label}, ${style}, ${x.align} aligned, ${x.y}% from top`;
}
export const designLabel = (d: TeeDesign) => `Front: ${describePrint(d.front)} · Back: ${describePrint(d.back)}`;
