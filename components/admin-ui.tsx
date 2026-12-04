import Link from "next/link";

export const STATUS_STYLE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-900",
  Confirmed: "bg-sky-100 text-sky-900",
  Shipped: "bg-indigo-100 text-indigo-900",
  Delivered: "bg-emerald-100 text-emerald-900",
  Cancelled: "bg-neutral-200 text-neutral-700",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status] ?? "bg-neutral-100"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}

export function PageHeader({ title, sub, back, children }: { title: string; sub?: React.ReactNode; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mb-6 sm:mb-8">
      {back && <Link href={back.href} className="mb-3 inline-block text-sm font-medium text-muted hover:text-ink">← {back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">{title}</h1>
          {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </div>
  );
}

export function Card({ title, action, className = "", children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-white p-12 text-center text-muted">
      <p>{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** GET search box; keeps other filters via hidden inputs. */
export function SearchBox({ placeholder, q, keep = {} }: { placeholder: string; q?: string; keep?: Record<string, string | undefined> }) {
  return (
    <form role="search" className="relative w-full sm:w-72">
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <label htmlFor="admin-q" className="sr-only">{placeholder}</label>
      <input id="admin-q" name="q" type="search" defaultValue={q} placeholder={placeholder} maxLength={100} className="input h-10 rounded-full bg-white pl-4 text-sm" />
    </form>
  );
}

export const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.04em] text-muted";
export const td = "px-4 py-3 align-middle";
