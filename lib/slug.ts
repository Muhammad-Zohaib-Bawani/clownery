/** "Horn OK Please Tee!" → "horn-ok-please-tee". Non-Latin names (e.g. Urdu) fall back to a random id. */
export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "") ||
  Math.random().toString(36).slice(2, 8);

/** First of base, base-2, base-3… not in `used`. */
export function nextFree(base: string, used: Iterable<string>) {
  const set = new Set(used);
  let s = base;
  for (let i = 2; set.has(s); i++) s = `${base}-${i}`;
  return s;
}
