import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/config";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const order = await db.order.findUnique({ where: { number }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="container-x py-10 sm:py-16">
      <p className="text-sm font-normal tracking-tight">Order {order.number}</p>
      <h1 className="h-display mt-2">Thank you! Honk honk.</h1>
      <p className="mt-6 max-w-2xl text-lg text-neutral-700">
        Your order is in, {order.fullName.split(" ")[0]}. We&apos;ve sent nothing to your inbox yet because we like to call first.
        Keep your phone nearby.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-2xl font-normal">What happens next</h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                ["1. We call", "Our team calls or messages you on " + order.phone + " to confirm the order."],
                ["2. We ship", "Your parcel is packed and handed to the courier within 1 to 2 working days."],
                ["3. You pay", `Pay ${formatPrice(order.total)} in cash when the rider arrives. That's it.`],
              ].map(([t, d]) => (
                <li key={t} className="border-[3px] border-black p-4">
                  <p className="font-normal">{t}</p>
                  <p className="mt-1 text-sm text-neutral-700">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="mb-4 text-2xl font-normal">Delivery details</h2>
            <address className="border-[3px] border-black p-4 not-italic leading-relaxed">
              <strong>{order.fullName}</strong><br />
              {order.address1}<br />
              {order.address2 && <>{order.address2}<br /></>}
              {order.city}, {order.province} {order.postalCode}<br />
              {order.country}<br />
              {order.phone} · {order.email}
              {order.notes && <><br /><span className="text-neutral-600">Notes: {order.notes}</span></>}
            </address>
            <p className="mt-3 text-sm font-medium tracking-tight">Payment: Cash on Delivery · Status: {order.status}</p>
          </section>
        </div>

        <aside className="h-fit space-y-4 border-[3px] border-black p-6" aria-label="Order summary">
          <h2 className="text-2xl font-normal">Summary</h2>
          <ul className="divide-y-2 divide-neutral-200">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2 text-sm">
                <span><span className="font-normal">{i.name}</span><br />Size {i.size} × {i.quantity}</span>
                <span className="font-medium">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt>Discount ({order.promoCode})</dt><dd>−{formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping ? formatPrice(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t-[3px] border-black pt-2 text-xl font-normal"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
          <Link href="/shop" className="btn w-full">Keep shopping</Link>
        </aside>
      </div>
    </div>
  );
}
