import Link from "next/link";

/** Light gradient page header used across the store (shop, cart, journal, info pages). */
export function PageHero({ crumbs = [], title, children, center = false }: { crumbs?: { href?: string; label: string }[]; title: React.ReactNode; children?: React.ReactNode; center?: boolean }) {
  return (
    <header className="bg-gradient-to-b from-white to-sky/50">
      <div className={`mx-auto max-w-[1280px] px-4 pb-8 pt-8 sm:px-[45px] sm:pb-10 sm:pt-12 ${center ? "text-center" : ""}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted">
            <Link href="/" className="hover:text-ink">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label}>
                {" "}<span aria-hidden>/</span>{" "}
                {c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink sm:text-5xl">{title}</h1>
        {children}
      </div>
    </header>
  );
}

export const panel = "rounded-card bg-white p-5 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)] sm:p-8";
