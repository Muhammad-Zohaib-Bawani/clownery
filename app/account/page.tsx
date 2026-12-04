import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ number?: string }> }) {
  const raw = (await searchParams).number;
  const number = typeof raw === "string" ? raw.trim().toUpperCase().slice(0, 20) : "";
  const found = number ? await db.order.findUnique({ where: { number }, select: { number: true } }) : null;
  if (found) redirect(`/order/${found.number}`);

  return (
    <div className="container-x max-w-xl py-16 sm:py-24">
      <h1 className="h-section">Track your order</h1>
      <p className="mt-4 text-muted">Customer accounts are coming soon. For now, enter the order number from your confirmation page (it starts with CLN-).</p>
      <form className="mt-8" action="/account">
        <label htmlFor="number" className="label">Order number</label>
        <div className="flex gap-2">
          <input id="number" name="number" defaultValue={number} placeholder="CLN-XXXXXXXX" className="input" required maxLength={20} aria-invalid={!!number} aria-describedby={number ? "number-err" : undefined} />
          <button className="btn shrink-0">Find order</button>
        </div>
        {number && <p id="number-err" className="error" role="alert">We couldn&apos;t find that order. Check the number or contact us on WhatsApp.</p>}
      </form>
    </div>
  );
}
