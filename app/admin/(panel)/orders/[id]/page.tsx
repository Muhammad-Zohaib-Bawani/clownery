import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES, formatPrice, paymentLabel } from "@/lib/config";
import { Card, PageHeader, StatusPill } from "@/components/admin-ui";
import { WhatsAppIcon } from "@/components/icons";
import { updateOrderStatus } from "../../../actions";

/** Pakistani numbers: 03xx… → 923xx… for wa.me. */
const waNumber = (phone: string) => phone.replace(/\D/g, "").replace(/^0/, "92");

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!order) notFound();
  const cod = order.payment === "COD";
  const pay = paymentLabel(order.payment);
  const waText = `Assalam o Alaikum ${order.fullName}! Clownery here about order ${order.number} (${formatPrice(order.total)}, ${pay}). Can you confirm your address?`;

  return (
    <>
      <PageHeader
        title={order.number}
        back={{ href: "/admin/orders", label: "All orders" }}
        sub={<>{order.createdAt.toLocaleString("en-GB")} · {pay}{order.paymentRef && <> (TID <span className="font-mono font-semibold text-ink">{order.paymentRef}</span>)</>} · <StatusPill status={order.status} /></>}
      >
        <form action={updateOrderStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={order.id} />
          <label htmlFor="status" className="sr-only">Status</label>
          <select id="status" name="status" defaultValue={order.status} className="input h-10 w-40 text-sm">
            {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="btn h-10 px-4 text-sm">Update</button>
        </form>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr] lg:gap-6">
        <Card title="Customer">
          <address className="not-italic leading-relaxed">
            <strong className="text-ink">{order.fullName}</strong><br />
            {order.address1}<br />
            {order.address2 && <>{order.address2}<br /></>}
            {order.city}, {order.province} {order.postalCode}<br />
            {order.country}
          </address>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/${waNumber(order.phone)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-2 rounded-full bg-[#25d366] px-4 text-sm font-semibold text-white hover:brightness-95">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
            <a href={`tel:${order.phone}`} className="chip h-9 px-4">Call {order.phone}</a>
            <a href={`mailto:${order.email}`} className="chip h-9 px-4">Email</a>
          </div>
          {order.notes && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm"><strong>Customer note:</strong> {order.notes}</p>}
        </Card>

        <Card title={`Items (${order.items.reduce((n, i) => n + i.quantity, 0)})`}>
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-3 text-sm">
                <span><span className="font-medium text-ink">{i.name}</span><br />{i.custom && <><span className="font-semibold text-brand-dark">{i.custom}</span><br /></>}<span className="text-muted">{i.color && `${i.color} · `}Size {i.size} · {formatPrice(i.price)} × {i.quantity}</span></span>
                <span className="font-semibold">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount ({order.promoCode})</dt><dd>−{formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shipping ? formatPrice(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between rounded-xl bg-bone px-3 py-2.5 text-base font-bold text-ink"><dt>{cod ? "Collect in cash" : `Paid by ${pay}: check it arrived`}</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
          {!cod && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-sm font-semibold text-ink">Payment screenshot</p>
              {order.paymentProof ? (
                <a href={`/admin/payment-proof/${order.paymentProof}`} target="_blank" rel="noopener" className="mt-2 inline-block" title="Open full size">
                  <img src={`/admin/payment-proof/${order.paymentProof}`} alt={`Payment screenshot for ${order.number}`} className="max-h-72 rounded-xl bg-bone object-contain ring-1 ring-line" />
                </a>
              ) : (
                <p className="mt-1 text-sm text-sale">No screenshot attached.</p>
              )}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
