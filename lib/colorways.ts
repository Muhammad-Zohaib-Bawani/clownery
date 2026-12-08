// Pure helpers, safe in client components (lib/db.ts pulls in Prisma).
export type Colorway = { name: string; hex: string; images: string[] };

/** "Black:#151515,Bone:#e9e4da" → [{ name, hex }] (invalid hex values are dropped) */
export const swatches = (s: string) =>
  s
    .split(",")
    .map((c) => {
      const [name, hex] = c.split(":").map((x) => x.trim());
      return { name, hex };
    })
    .filter((c) => c.name && /^#[0-9a-fA-F]{3,8}$/.test(c.hex ?? ""));

/** Saved colorways, or the legacy swatch list (no photos) for products not re-saved since. */
export function colorways(p: { colorways: unknown; colors: string }): Colorway[] {
  const saved = Array.isArray(p.colorways) ? (p.colorways as Colorway[]) : [];
  return saved.length ? saved : swatches(p.colors).map((c) => ({ ...c, images: [] }));
}
