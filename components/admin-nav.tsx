"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BoxIcon, DocIcon, HomeIcon, LayersIcon, TagIcon } from "./icons";

const ITEMS = [
  { href: "/admin", label: "Dashboard", Icon: HomeIcon },
  { href: "/admin/orders", label: "Orders", Icon: BoxIcon },
  { href: "/admin/products", label: "Products", Icon: TagIcon },
  { href: "/admin/collections", label: "Collections", Icon: LayersIcon },
  { href: "/admin/articles", label: "Journal", Icon: DocIcon },
];

export function AdminNav({ pending }: { pending: number }) {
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
            {label === "Orders" && pending > 0 && (
              <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${active ? "bg-white/25" : "bg-amber-100 text-amber-900"}`}>
                {pending}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
