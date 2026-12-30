import type { Metadata } from "next";
import Link from "next/link";
import { TeeThumb } from "@/components/tee-thumb";
import { CUSTOM_TEE } from "@/lib/print";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, paymentLabel, waLink } from "@/lib/config";
import { PageHero, panel } from "@/components/page-hero";
import { StatusPill } from "@/components/admin-ui";
import { WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const order = await db.order.findUnique({ where: { number }, include: { items: true } });
  if (!order) notFound();
  // Product photos for the summary (items are snapshots, products may be gone).
  const products = await db.product.findMany({ where: { id: { in: order.items.map((i) => i.productId) } }, select: { id: true, images: true } });
  const img = (id: string) => products.find((p) => p.id === id)?.images.split("\n")[0];

  const steps = [
    ["We call", `We call or message you on ${order.phone} to confirm.`],
    ["We ship", "Packed and handed to the courier in 1 to 2 working days."],
    order.payment === "COD"
      ? ["You pay", `Pay ${formatPrice(order.total)} in cash when the rider arrives.`]
      : ["We check", `We confirm your ${paymentLabel(order.payment)} payment of ${formatPrice(order.total)} before we ship.`],
  ];

  return (
    <div className="pb-4">
      <PageHero crumbs={[{ label: `Order ${order.number}` }]} title={<>Thank you! Honk honk <span className="align-middle text-[0.6em]" aria-hidden>🎉</span></>}>
        <p className="mt-3 max-w-xl text-sm text-ink/80 sm:text-base">
          Your order is in, {order.fullName.split(" ")[0]}. We like to call before we ship, so keep your phone nearby.
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-white/80 px-3 py-1 font-semibold text-ink">{order.number}</span>
          <StatusPill status={order.status} />
        </p>
      </PageHero>

      <div className="mx-auto grid max-w-[1280px] items-start gap-6 px-4 pt-6 sm:px-[45px] sm:pt-8 lg:grid-cols-[1fr_420px] lg:gap-10">
        <div className="space-y-5">
          <section className={panel} aria-labelledby="next-h">
            <h2 id="next-h" className="h-section mb-5 text-ink">What happens next</h2>
            <ol className="grid gap-3 sm:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t} className="soft p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white" aria-hidden>{i + 1}</span>
                  <p className="mt-3 font-semibold text-ink">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={panel} aria-labelledby="delivery-h">
            <h2 id="delivery-h" className="h-section mb-5 text-ink">Delivery details</h2>
            <address className="text-sm not-italic leading-relaxed text-ink/80">
              <strong className="text-ink">{order.fullName}</strong><br />
              {order.address1}<br />
              {order.address2 && <>{order.address2}<br /></>}
              {order.city}, {order.province} {order.postalCode}<br />
              {order.country}<br />
              {order.phone} · {order.email}
              {order.notes && <><br /><span className="text-muted">Notes: {order.notes}</span></>}
            </address>
            <p className="mt-4 rounded-xl bg-bone px-4 py-3 text-sm font-medium text-ink">
              Payment: {paymentLabel(order.payment)}{order.paymentRef && <span className="text-muted"> · Transaction ID {order.paymentRef}</span>}
              {order.paymentProof && <span className="block text-xs text-muted">Screenshot received. We&apos;ll confirm your payment before we ship.</span>}
            </p>
          </section>
        </div>

        <aside className="soft space-y-5 p-5 sm:p-7 lg:sticky lg:top-[141px]" aria-labelledby="summary-h">
          <h2 id="summary-h" className="font-display text-base font-extrabold uppercase tracking-[-0.01em] text-ink sm:text-lg">Summary</h2>
          <ul className="space-y-4">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {i.productId === CUSTOM_TEE.id ? <TeeThumb color={i.color} className="h-16 w-16" /> : img(i.productId) ? <img src={img(i.productId)} alt="" className="h-16 w-16 rounded-2xl bg-card object-contain p-1" /> : <span className="block h-16 w-16 rounded-2xl bg-card" />}
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-white">{i.quantity}<span className="sr-only"> ×</span></span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-card text-[15px] font-semibold leading-tight text-navy">{i.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{[i.color, `Size ${i.size}`, i.custom].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="shrink-0 font-card font-black text-navy">{formatPrice(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-line pt-5 text-sm text-ink/80">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt>Discount ({order.promoCode})</dt><dd>−{formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping ? formatPrice(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-ink"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
          <Link href="/shop" className="btn h-12 w-full">Keep shopping</Link>
          <a href={waLink(`Hi Clownery! About my order ${order.number}.`)} target="_blank" rel="noopener" className="btn-outline h-12 w-full gap-2">
            <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> Questions? WhatsApp us
          </a>
        </aside>
      </div>
    </div>
  );
}
