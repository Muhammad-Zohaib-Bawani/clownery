import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { AdminNav } from "@/components/admin-nav";
import { Logo } from "@/components/header";
import { ExternalIcon, LogoutIcon } from "@/components/icons";
import { logout } from "../actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [pending, reviews] = await Promise.all([db.order.count({ where: { status: "Pending" } }), db.review.count({ where: { approved: false } })]);
  const sub = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 transition-colors hover:bg-bone hover:text-ink";

  return (
    <div className="min-h-screen bg-bone lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 z-30 border-b border-line bg-white lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col gap-3 p-3 lg:gap-6 lg:p-5">
          <div className="flex items-center justify-between gap-3 px-1 lg:block">
            <Link href="/admin" aria-label="Admin dashboard" className="block rounded-sm">
              <Logo className="w-[120px] lg:w-[150px]" />
            </Link>
            <span className="rounded-full bg-bone px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted lg:mt-2 lg:inline-block">Admin</span>
          </div>
          <AdminNav pending={pending} reviews={reviews} />
          <div className="hidden border-t border-line pt-4 lg:mt-auto lg:block">
            <a href="/" target="_blank" rel="noopener" className={sub}><ExternalIcon className="h-5 w-5" /> View store</a>
            <form action={logout}>
              <button className={`${sub} w-full`}><LogoutIcon className="h-5 w-5" /> Log out</button>
            </form>
          </div>
        </div>
      </aside>

      <main id="admin-main" className="min-w-0 px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
        {/* Store link + logout on small screens (sidebar footer is desktop only). */}
        <div className="mx-auto mt-10 flex max-w-6xl gap-4 border-t border-line pt-6 text-sm lg:hidden">
          <a href="/" target="_blank" rel="noopener" className="font-medium underline-offset-4 hover:underline">View store</a>
          <form action={logout}><button className="font-medium underline-offset-4 hover:underline">Log out</button></form>
        </div>
      </main>
    </div>
  );
}
