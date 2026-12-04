import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "./config.ts";

// Shared by the cart UI (display) and the server (authoritative, with DB prices).
export function computeTotals(lines: { price: number; quantity: number }[], promoPercent = 0) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const discount = Math.round((subtotal * promoPercent) / 100);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
