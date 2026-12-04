import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES, formatPrice } from "@/lib/config";
import { updateOrderStatus } from "../../../actions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <Link href="/admin/orders" className="text-sm font-medium underline">← All orders</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-section">{order.number}</h1>
          <p className="text-neutral-600">{order.createdAt.toLocaleString("en-GB")} · Cash on Delivery</p>
        </div>
        <form action={updateOrderStatus} className="flex items-end gap-2">
          <input type="hidden" name="id" value={order.id} />
          <div>
            <label htmlFor="status" className="label">Status</label>
            <select id="status" name="status" defaultValue={order.status} className="input">
              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button className="btn">Update</button>
        </form>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <section className="border-[3px] border-black p-5">
          <h2 className="mb-3 font-normal">Customer</h2>
          <address className="not-italic leading-relaxed">
            <strong>{order.fullName}</strong><br />
            <a href={`tel:${order.phone}`} className="underline">{order.phone}</a> · <a href={`mailto:${order.email}`} className="underline">{order.email}</a><br />
            {order.address1}<br />
            {order.address2 && <>{order.address2}<br /></>}
            {order.city}, {order.province} {order.postalCode}<br />
            {order.country}
          </address>
          {order.notes && <p className="mt-3 bg-neutral-100 p-3"><strong>Notes:</strong> {order.notes}</p>}
        </section>
        <section className="border-[3px] border-black p-5">
          <h2 className="mb-3 font-normal">Items</h2>
          <ul className="divide-y-2 divide-neutral-200">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2">
                <span>{i.name} · {i.size} × {i.quantity}</span>
                <span className="font-medium">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t-[3px] border-black pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt>Discount ({order.promoCode})</dt><dd>−{formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(order.shipping)}</dd></div>
            <div className="flex justify-between text-lg font-normal"><dt>Total (collect in cash)</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
