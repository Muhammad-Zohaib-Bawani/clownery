"use server";

import { randomInt } from "node:crypto";
import { db, colorways, csv, lines, paymentAccounts } from "@/lib/db";
import { computeTotals } from "@/lib/pricing";
import { promoPercent } from "@/lib/promos";
import { CUSTOM_TEE, TEES, TEE_SIZES, customLabel, designLabel } from "@/lib/print";
import { cartItemsSchema, checkoutSchema, fieldErrors, reviewSchema } from "@/lib/validation";

export async function applyPromo(code: unknown) {
  if (typeof code !== "string" || code.length > 20) return null;
  const percent = promoPercent(code);
  return percent ? { code: code.trim().toUpperCase(), percent } : null;
}

/** Current name/price/image for the given product ids. Missing ids are omitted. */
export async function refreshCart(ids: unknown) {
  if (!Array.isArray(ids) || ids.length > 50 || !ids.every((i) => typeof i === "string")) return {};
  const products = await db.product.findMany({ where: { id: { in: ids } } });
  const { id, name, price, slug, image } = CUSTOM_TEE;
  return Object.fromEntries([
    ...products.map((p) => [p.id, { name: p.name, price: p.price, slug: p.slug, image: lines(p.images)[0] ?? "" }] as const),
    [id, { name, price, slug, image }] as const,
  ]);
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

  const { payment } = customer.data;
  if (payment !== "COD" && !(await paymentAccounts()).some((m) => m.id === payment))
    return { ok: false, message: "That payment method is not available. Please choose another." };

  const items = cartItemsSchema.safeParse(input?.items);
  if (!items.success) return { ok: false, message: items.error.issues[0].message };

  // Never trust client prices: load every product and price from the database.
  const products = await db.product.findMany({ where: { id: { in: items.data.map((i) => i.productId) } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const orderLines = [];
  for (const item of items.data) {
    if (item.productId === CUSTOM_TEE.id) {
      if (!item.design || !TEE_SIZES.includes(item.size) || !TEES.some((t) => t.name === item.color))
        return { ok: false, message: "Your custom tee can't be ordered as saved. Please remove it from your cart and design it again." };
      orderLines.push({ productId: CUSTOM_TEE.id, slug: CUSTOM_TEE.slug, name: CUSTOM_TEE.name, size: item.size, color: item.color, custom: designLabel(item.design), price: CUSTOM_TEE.price, quantity: item.quantity });
      continue;
    }
    const p = byId.get(item.productId);
    if (!p) return { ok: false, message: "An item in your cart is no longer available. Please review your cart." };
    if (!csv(p.sizes).includes(item.size)) return { ok: false, message: `Size ${item.size} is not available for ${p.name}.` };
    const colors = colorways(p).map((c) => c.name);
    if (colors.length ? !colors.includes(item.color) : item.color)
      return { ok: false, message: `Please pick an available colour for ${p.name} (remove it from your cart and add it again).` };
    orderLines.push({ productId: p.id, slug: p.slug, name: p.name, size: item.size, color: item.color, custom: item.custom ? customLabel(item.custom) : "", price: p.price, quantity: item.quantity });
  }

  const promoCode = typeof input.promoCode === "string" && promoPercent(input.promoCode) ? input.promoCode.trim().toUpperCase() : null;
  const totals = computeTotals(orderLines, promoPercent(promoCode));

  try {
    const order = await db.order.create({
      data: { ...customer.data, paymentRef: payment === "COD" ? "" : customer.data.paymentRef, paymentProof: payment === "COD" ? "" : customer.data.paymentProof, ...totals, promoCode, number: orderNumber(), items: { create: orderLines } },
    });
    return { ok: true, number: order.number };
  } catch (e) {
    console.error("placeOrder failed", e);
    return { ok: false, message: "We couldn't place your order. Please try again in a moment." };
  }
}

/** Order list for the account page. The unguessable order number is the key, same as /order/[number]. */
export async function myOrders(numbers: unknown) {
  if (!Array.isArray(numbers) || numbers.length > 20 || !numbers.every((n) => typeof n === "string" && n.length <= 20)) return [];
  const orders = await db.order.findMany({
    where: { number: { in: numbers } },
    select: { number: true, status: true, total: true, createdAt: true, items: { select: { quantity: true } } },
    orderBy: { createdAt: "desc" },
  });
  return orders.map(({ items, ...o }) => ({ ...o, count: items.reduce((n, i) => n + i.quantity, 0) }));
}

export type ReviewState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

// ponytail: honeypot only, no rate limit; every review waits for admin approval, so spam never goes live.
export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  const thanks = { ok: true, message: "Thanks! Your review will show here once we've had a look." };
  if (form.get("website")) return thanks; // hidden field only bots fill in
  const raw = Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error), values: raw };
  try {
    await db.review.create({ data: parsed.data });
  } catch (e) {
    console.error("submitReview failed", e);
    return { ok: false, message: "We couldn't save your review. Please try again in a moment.", values: raw };
  }
  return thanks;
}
