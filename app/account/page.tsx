import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { waLink } from "@/lib/config";
import { PageHero, panel } from "@/components/page-hero";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ number?: string }> }) {
  const raw = (await searchParams).number;
  const number = typeof raw === "string" ? raw.trim().toUpperCase().slice(0, 20) : "";
  const found = number ? await db.order.findUnique({ where: { number }, select: { number: true } }) : null;
  if (found) redirect(`/order/${found.number}`);

  return (
    <div className="pb-4">
      <PageHero crumbs={[{ label: "Track your order" }]} title="Track your order">
        <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">Enter the order number from your confirmation page. It starts with CLN-.</p>
      </PageHero>
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        <form action="/account" className={`${panel} mx-auto max-w-xl`}>
          <label htmlFor="number" className="label">Order number</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="number" name="number" defaultValue={number} placeholder="CLN-XXXXXXXX" className="input uppercase" required maxLength={20} aria-invalid={!!number} aria-describedby={number ? "number-err" : undefined} />
            <button className="btn shrink-0">Find order</button>
          </div>
          {number && <p id="number-err" className="error" role="alert">We couldn&apos;t find that order. Check the number or contact us on WhatsApp.</p>}
          <p className="mt-5 text-xs text-muted">Lost your number? <a href={waLink("Hi Clownery! I need help finding my order.")} target="_blank" rel="noopener" className="font-semibold text-brand-dark underline-offset-4 hover:underline">Message us on WhatsApp</a> with your name and phone.</p>
        </form>
      </div>
    </div>
  );
}
