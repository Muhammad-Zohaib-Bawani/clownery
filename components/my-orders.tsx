"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { myOrders } from "@/app/actions";
import { formatPrice } from "@/lib/config";
import { StatusPill } from "./admin-ui";
import { panel } from "./page-hero";

// ponytail: order numbers live in this browser only; add logins if customers need their orders on every device.
const KEY = "clownery-orders-v1";
const MAX = 20;

function savedOrders(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((n) => typeof n === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Remember a placed order. Never throws: the order is already in, so a full or blocked storage must not look like a failure. */
export function rememberOrder(number: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([number, ...savedOrders().filter((n) => n !== number)].slice(0, MAX)));
  } catch {}
}

/** Orders placed from this browser, newest first, with their live status. */
export function MyOrders() {
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof myOrders>> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const numbers = savedOrders();
    if (!numbers.length) return setOrders([]);
    myOrders(numbers).then(setOrders).catch(() => setFailed(true));
  }, []);

  return (
    <section className={panel} aria-labelledby="my-orders-h">
      <h2 id="my-orders-h" className="h-section mb-5 text-ink">Your orders</h2>
      {failed ? (
        <p className="error" role="alert">We couldn&apos;t load your orders. Please refresh the page.</p>
      ) : !orders ? (
        <div className="h-20 animate-pulse rounded-2xl bg-bone" aria-busy="true" aria-label="Loading your orders" />
      ) : orders.length === 0 ? (
        <p className="text-sm text-muted">No orders from this device yet. <Link href="/shop" className="font-semibold text-brand-dark underline-offset-4 hover:underline">Start shopping</Link></p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.number}>
              <Link href={`/order/${o.number}`} className="soft flex items-center justify-between gap-4 p-4 transition-shadow hover:ring-2 hover:ring-brand">
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">{o.number}</span>
                  <span className="mt-0.5 block text-xs text-muted">{o.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {o.count} {o.count === 1 ? "item" : "items"}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusPill status={o.status} />
                  <span className="font-card font-black text-navy">{formatPrice(o.total)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
