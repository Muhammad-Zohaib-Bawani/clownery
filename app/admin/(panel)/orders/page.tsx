import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES, formatPrice } from "@/lib/config";
import { Empty, PageHeader, SearchBox, StatusPill, td, th } from "@/components/admin-ui";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = ORDER_STATUSES.find((s) => s === sp.status);
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const search = q
    ? { OR: ["number", "fullName", "phone", "city"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) }
    : {};

  // ponytail: latest 200 orders, add pagination when order volume needs it
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where: { ...(filter && { status: filter }), ...search }, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { items: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s?: string) => (s ? counts.find((c) => c.status === s)?._count ?? 0 : counts.reduce((n, c) => n + c._count, 0));

  return (
    <>
      <PageHeader title="Orders" sub="Cash on Delivery. Confirm by phone or WhatsApp before shipping.">
        <SearchBox placeholder="Search number, name, phone, city" q={q} keep={{ status: filter }} />
      </PageHeader>

      <nav aria-label="Filter by status" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={{ pathname: "/admin/orders", query: { ...(s && { status: s }), ...(q && { q }) } }}
            aria-current={s === filter ? "page" : undefined}
            className="chip h-9 gap-2 px-4"
          >
            {s ?? "All"} <span className="text-xs opacity-70">{count(s)}</span>
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <Empty>{q || filter ? "No orders match this filter." : "No orders yet."}</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)]">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line bg-bone/60">
              <tr>{["Order", "Date", "Customer", "City", "Items", "Total", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-bone/50">
                  <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand-dark hover:underline">{o.number}</Link></td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{o.createdAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                  <td className={td}><span className="font-medium">{o.fullName}</span><br /><span className="text-muted">{o.phone}</span></td>
                  <td className={td}>{o.city}</td>
                  <td className={td}>{o._count.items}</td>
                  <td className={`${td} whitespace-nowrap font-semibold`}>{formatPrice(o.total)}</td>
                  <td className={td}><StatusPill status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
