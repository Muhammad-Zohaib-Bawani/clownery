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
