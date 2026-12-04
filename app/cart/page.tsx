"use client";

import Link from "next/link";
import { CartLines, FreeShippingNote, PromoForm, TotalsTable, useCart } from "@/components/cart";

export default function CartPage() {
  const { lines, ready, totals } = useCart();

  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="h-display">Your cart</h1>
      {!ready ? (
        <div className="mt-10 h-40 animate-pulse bg-neutral-100" aria-busy="true" aria-label="Loading cart" />
      ) : lines.length === 0 ? (
        <div className="mt-10 border-[3px] border-dashed border-black p-12 text-center">
          <p className="text-2xl font-normal">Your cart is empty.</p>
          <p className="mt-2 text-neutral-700">Even clowns need clothes.</p>
          <Link href="/shop" className="btn mt-6">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <CartLines />
          <aside className="h-fit space-y-6 border-[3px] border-black p-6">
            <h2 className="text-2xl font-normal">Summary</h2>
            <FreeShippingNote subtotal={totals.subtotal} />
            <PromoForm />
            <TotalsTable />
            <Link href="/checkout" className="btn w-full py-4">Checkout</Link>
            <p className="text-center text-sm text-neutral-600">Cash on Delivery. Pay when it arrives.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
