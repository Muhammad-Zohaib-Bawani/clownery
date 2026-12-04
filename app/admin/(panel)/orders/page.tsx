import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES, formatPrice } from "@/lib/config";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = ORDER_STATUSES.find((s) => s === status);
  // ponytail: latest 200 orders, add pagination when order volume needs it
  const orders = await db.order.findMany({ where: filter ? { status: filter } : {}, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { items: true } } } });

  return (
    <div>
      <h1 className="h-section">Orders</h1>
      <nav aria-label="Filter by status" className="my-6 flex flex-wrap gap-2 text-sm font-medium">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} aria-current={s === filter ? "page" : undefined} className={`border-2 border-black px-3 py-1 ${s === filter ? "bg-black text-white" : ""}`}>
            {s ?? "All"}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="border-[3px] border-dashed border-black p-10 text-center font-normal">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto border-[3px] border-black">
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>{["Order", "Date", "Customer", "City", "Items", "Total", "Status"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y-2 divide-neutral-200">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-neutral-100">
                  <td className="p-3 font-normal"><Link href={`/admin/orders/${o.id}`} className="underline">{o.number}</Link></td>
                  <td className="p-3 whitespace-nowrap">{o.createdAt.toLocaleString("en-GB")}</td>
                  <td className="p-3">{o.fullName}<br /><span className="text-neutral-600">{o.phone}</span></td>
                  <td className="p-3">{o.city}</td>
                  <td className="p-3">{o._count.items}</td>
                  <td className="p-3 whitespace-nowrap font-medium">{formatPrice(o.total)}</td>
                  <td className="p-3"><span className="border-2 border-black px-2 py-0.5 font-medium">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
