"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BoxIcon, DocIcon, HomeIcon, LayersIcon, StarIcon, TagIcon, WalletIcon } from "./icons";

const ITEMS = [
  { href: "/admin", label: "Dashboard", Icon: HomeIcon },
  { href: "/admin/orders", label: "Orders", Icon: BoxIcon },
  { href: "/admin/products", label: "Products", Icon: TagIcon },
  { href: "/admin/collections", label: "Collections", Icon: LayersIcon },
  { href: "/admin/articles", label: "Journal", Icon: DocIcon },
  { href: "/admin/reviews", label: "Reviews", Icon: StarIcon },
  { href: "/admin/payments", label: "Payments", Icon: WalletIcon },
];

/** pending = orders waiting, reviews = reviews waiting for approval (shown as badges). */
export function AdminNav({ pending, reviews }: { pending: number; reviews: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-brand-gradient text-white shadow-sm" : "text-ink/75 hover:bg-bone hover:text-ink"
            }`}
          >
            <Icon className="h-5 w-5" />
            {label}
            {(() => {
              const n = label === "Orders" ? pending : label === "Reviews" ? reviews : 0;
              return n > 0 && (
                <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${active ? "bg-white/25" : "bg-amber-100 text-amber-900"}`}>
                  {n}
                </span>
              );
            })()}
          </Link>
        );
      })}
    </nav>
  );
}
