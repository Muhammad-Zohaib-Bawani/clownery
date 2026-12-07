"use client";

import Link from "next/link";
import { CartLines, FreeShippingNote, PromoForm, TotalsTable, useCart } from "@/components/cart";

export default function CartPage() {
  const { lines, ready, totals } = useCart();

  return (
    <div className="pb-4">
      <header className="bg-gradient-to-b from-white to-sky/50">
        <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 sm:px-[45px] sm:pb-10 sm:pt-12">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted">
            <Link href="/shop" className="hover:text-ink">Shop</Link> <span aria-hidden>/</span> <span className="text-ink">Cart</span>
          </nav>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink sm:text-5xl">Your cart</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        {!ready ? (
          <div className="h-40 animate-pulse rounded-card bg-bone" aria-busy="true" aria-label="Loading cart" />
        ) : lines.length === 0 ? (
          <div className="soft mx-auto max-w-xl p-10 text-center">
            <p className="font-display text-xl font-extrabold uppercase text-ink">Nothing here yet</p>
            <p className="mt-2 text-muted">Even clowns need clothes.</p>
            <Link href="/shop" className="btn mt-6">Start shopping</Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px] lg:gap-10">
            <div className="rounded-card bg-white p-4 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-6">
              <CartLines />
            </div>
            <aside className="soft space-y-5 p-5 sm:p-7 lg:sticky lg:top-[141px]" aria-labelledby="summary-h">
              <h2 id="summary-h" className="font-display text-base font-extrabold uppercase tracking-[-0.01em] text-ink sm:text-lg">Summary</h2>
              <FreeShippingNote subtotal={totals.subtotal} />
              <PromoForm />
              <div className="border-t border-line pt-5 text-sm text-ink/80"><TotalsTable /></div>
              <Link href="/checkout" className="btn h-14 w-full text-base shadow-[0_12px_28px_-12px_rgba(64,87,147,0.8)]">Checkout</Link>
              <p className="text-center text-xs text-muted">Cash on Delivery. Pay when it arrives.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
