"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, SALE, SITE, waLink } from "@/lib/config";
import logo from "@/public/images/brand/logo.png";
import { useCart } from "./cart";
import { BagIcon, ChevronDown } from "./icons";


export function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return <Image src={logo} alt={SITE.name} priority={priority} className={`h-auto ${className}`} sizes="(min-width: 1024px) 330px, 160px" />;
}

export function Header() {
  const pathname = usePathname();
  const { count, ready, setOpen: openCart } = useCart();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  const link = "text-xs uppercase tracking-[0.02em] text-ink underline-offset-4 hover:underline sm:text-base";

  return (
    <header className="sticky top-0 z-40 bg-brand-gradient">
      <div className="mx-auto grid h-(--header-h) max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:h-[117px] sm:px-[54px]">
        {/* Left: collections menu */}
        <div ref={menuRef} className="relative">
          <button type="button" className={`${link} inline-flex items-center gap-1`} aria-expanded={open} aria-controls="collections-menu" onClick={() => setOpen((v) => !v)}>
            Collections <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          <ul id="collections-menu" hidden={!open} className="absolute left-0 top-full mt-3 w-64 rounded-2xl bg-paper p-2 shadow-[0_12px_40px_rgba(23,18,53,0.18)]">
            <li><Link href="/shop" className="block rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-bone">Shop all</Link></li>
            {CATEGORIES.map((c) => (
              <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className="block rounded-xl px-4 py-2.5 text-sm hover:bg-bone">{c.name}</Link></li>
            ))}
            {SALE.enabled && <li><Link href={SALE.href} className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-sale hover:bg-bone">Sale</Link></li>}
            <li><Link href="/journal" className="block rounded-xl px-4 py-2.5 text-sm hover:bg-bone">Journal</Link></li>
            <li><Link href="/account" className="block rounded-xl px-4 py-2.5 text-sm hover:bg-bone">Track your order</Link></li>
          </ul>
        </div>

        <Link href="/" aria-label={`${SITE.name} home`} className="rounded-sm">
          <Logo priority className="w-[132px] sm:w-[240px] lg:w-[330px]" />
        </Link>

        {/* Right: contact, WhatsApp, cart */}
        <div className="flex items-center justify-end gap-2 sm:gap-5">
          <Link href="/contact" className={`${link} hidden md:inline`}>Contact us</Link>
          <a href={waLink()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="shrink-0 rounded-full">
            <img src="/images/brand/whatsapp.svg" alt="" className="h-9 w-9 sm:h-[52px] sm:w-[55px]" />
          </a>
          <button type="button" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-white/20" onClick={() => openCart(true)} aria-label={`Open cart, ${ready ? count : 0} items`}>
            <BagIcon className="h-6 w-6" />
            {ready && count > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{count}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
