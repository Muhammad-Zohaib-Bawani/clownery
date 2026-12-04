import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { logout } from "../actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="container-x py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-black pb-4">
        <nav aria-label="Admin" className="flex flex-wrap gap-2">
          {["orders", "products", "articles"].map((s) => (
            <Link key={s} href={`/admin/${s}`} className="border-[3px] border-black px-4 py-2 text-sm font-normal capitalize tracking-tight hover:bg-black hover:text-white">
              {s}
            </Link>
          ))}
        </nav>
        <form action={logout}><button className="text-sm font-medium underline">Log out</button></form>
      </div>
      {children}
    </div>
  );
}
