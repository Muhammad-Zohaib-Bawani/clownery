// Promo codes live server-side only so they never ship in the client bundle.
// Value = percent off the subtotal.
const PROMO_CODES: Record<string, number> = {
  CLOWN10: 10,
};

export function promoPercent(code: string | undefined | null) {
  return code ? PROMO_CODES[code.trim().toUpperCase()] ?? 0 : 0;
}
