import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/config";
import { Card, Empty, PageHeader, StatusPill, td, th } from "@/components/admin-ui";
import { PlusIcon } from "@/components/icons";

export default async function Dashboard() {
  await requireAdmin();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const notCancelled = { status: { not: "Cancelled" } };

  const [revenue, delivered, pending, todayCount, products, recent] = await Promise.all([
    db.order.aggregate({ where: notCancelled, _sum: { total: true }, _count: true }),
    db.order.aggregate({ where: { status: "Delivered" }, _sum: { total: true } }),
    db.order.count({ where: { status: "Pending" } }),
    db.order.count({ where: { createdAt: { gte: today } } }),
    db.product.count(),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Order value", value: formatPrice(revenue._sum.total ?? 0), sub: `${revenue._count} orders, excl. cancelled` },
    { label: "Cash collected", value: formatPrice(delivered._sum.total ?? 0), sub: "Delivered orders" },
    { label: "Needs action", value: pending, sub: "Pending orders", href: "/admin/orders?status=Pending", hot: pending > 0 },
    { label: "Today", value: todayCount, sub: `${products} products live` },
  ];

  return (
    <>
      <PageHeader title="Dashboard" sub={today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}>
        <Link href="/admin/products/new" className="btn h-10 px-4 text-sm"><PlusIcon className="h-4 w-4" /> New product</Link>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-muted">{s.label}</p>
              <p className={`mt-2 text-xl font-bold tracking-[-0.02em] sm:text-2xl ${s.hot ? "text-amber-700" : "text-ink"}`}>{s.value}</p>
              <p className="mt-1 text-xs text-muted">{s.sub}</p>
            </>
          );
          const cls = "block h-full rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-5";
          return <li key={s.label}>{s.href ? <Link href={s.href} className={`${cls} transition-shadow hover:shadow-md`}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
        })}
      </ul>

      <Card title="Recent orders" className="mt-6" action={<Link href="/admin/orders" className="text-sm font-medium text-brand-dark hover:underline">View all</Link>}>
        {recent.length === 0 ? (
          <Empty>No orders yet. They will show up here as soon as a customer checks out.</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-y border-line bg-bone/60"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>City</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
              <tbody className="divide-y divide-line">
                {recent.map((o) => (
                  <tr key={o.id} className="hover:bg-bone/50">
                    <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand-dark hover:underline">{o.number}</Link></td>
                    <td className={td}>{o.fullName}</td>
                    <td className={td}>{o.city}</td>
                    <td className={`${td} font-semibold`}>{formatPrice(o.total)}</td>
                    <td className={td}><StatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
