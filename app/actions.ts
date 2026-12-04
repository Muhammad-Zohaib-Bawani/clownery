"use server";

import { randomInt } from "node:crypto";
import { db, csv, lines } from "@/lib/db";
import { computeTotals } from "@/lib/pricing";
import { promoPercent } from "@/lib/promos";
import { cartItemsSchema, checkoutSchema, emailSchema, fieldErrors } from "@/lib/validation";

export async function applyPromo(code: unknown) {
  if (typeof code !== "string" || code.length > 20) return null;
  const percent = promoPercent(code);
  return percent ? { code: code.trim().toUpperCase(), percent } : null;
}

/** Current name/price/image for the given product ids. Missing ids are omitted. */
export async function refreshCart(ids: unknown) {
  if (!Array.isArray(ids) || ids.length > 50 || !ids.every((i) => typeof i === "string")) return {};
  const products = await db.product.findMany({ where: { id: { in: ids } } });
  return Object.fromEntries(
    products.map((p) => [p.id, { name: p.name, price: p.price, slug: p.slug, image: lines(p.images)[0] ?? "" }]),
  );
}

export type SubscribeState = { ok: boolean; message: string } | null;

export async function subscribe(_prev: SubscribeState, form: FormData): Promise<SubscribeState> {
  const parsed = emailSchema.safeParse(form.get("email") ?? "");
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const email = parsed.data.toLowerCase();
  await db.subscriber.upsert({ where: { email }, update: {}, create: { email } });
  return { ok: true, message: "You're in. Expect fewer emails than jokes." };
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
// ponytail: 32^8 ≈ 1e12 numbers, collisions negligible; add a retry loop if volume ever gets huge.
const orderNumber = () => "CLN-" + Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export type PlaceOrderResult =
  | { ok: true; number: string }
  | { ok: false; message: string; errors?: Record<string, string> };

export async function placeOrder(input: { customer: unknown; items: unknown; promoCode?: unknown }): Promise<PlaceOrderResult> {
  const customer = checkoutSchema.safeParse(input?.customer);
  if (!customer.success)
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(customer.error) };

  const items = cartItemsSchema.safeParse(input?.items);
  if (!items.success) return { ok: false, message: items.error.issues[0].message };

  // Never trust client prices: load every product and price from the database.
  const products = await db.product.findMany({ where: { id: { in: items.data.map((i) => i.productId) } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const orderLines = [];
  for (const item of items.data) {
    const p = byId.get(item.productId);
    if (!p) return { ok: false, message: "An item in your cart is no longer available. Please review your cart." };
    if (!csv(p.sizes).includes(item.size)) return { ok: false, message: `Size ${item.size} is not available for ${p.name}.` };
    orderLines.push({ productId: p.id, slug: p.slug, name: p.name, size: item.size, price: p.price, quantity: item.quantity });
  }

  const promoCode = typeof input.promoCode === "string" && promoPercent(input.promoCode) ? input.promoCode.trim().toUpperCase() : null;
  const totals = computeTotals(orderLines, promoPercent(promoCode));

  try {
    const order = await db.order.create({
      data: { ...customer.data, ...totals, promoCode, number: orderNumber(), items: { create: orderLines } },
    });
    return { ok: true, number: order.number };
  } catch (e) {
    console.error("placeOrder failed", e);
    return { ok: false, message: "We couldn't place your order. Please try again in a moment." };
  }
}
