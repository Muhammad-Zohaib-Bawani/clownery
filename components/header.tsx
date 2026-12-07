"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SALE, SITE, waLink } from "@/lib/config";
import type { NavCollection } from "@/lib/db";
import logo from "@/public/images/brand/logo.png";
import { useCart } from "./cart";
import { BagIcon, ChevronDown, CloseIcon, SearchIcon, UserIcon } from "./icons";
export function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return <Image src={logo} alt={SITE.name} priority={priority} className={`h-auto ${className}`} sizes="(min-width: 1024px) 330px, 160px" />;
}

export function Header({ collections }: { collections: NavCollection[] }) {
  const pathname = usePathname();
  const { count, ready, setOpen: openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setSearch(false);
    };
    const onClick = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  const icon = "inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/25";
  const link = "text-xs uppercase tracking-[0.02em] text-ink underline-offset-4 hover:underline sm:text-base";

  return (
    <header className="sticky top-0 z-40 bg-brand-gradient">
      <div className="mx-auto grid h-(--header-h) max-w-[1280px] grid-cols-[auto_1fr_auto] items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-3 px-4 sm:h-[117px] sm:px-[54px]">
        {/* Left: collections menu */}
        <div ref={menuRef} className="relative">
          <button type="button" className={`${link} inline-flex items-center gap-1`} aria-expanded={open} aria-controls="collections-menu" onClick={() => setOpen((v) => !v)}>
            <span className="sm:hidden">Shop</span><span className="hidden sm:inline">Collections</span> <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          <ul id="collections-menu" inert={!open} className={`glass absolute left-0 top-full z-50 mt-3 w-64 origin-top-left rounded-2xl bg-white/85 p-2 transition-[opacity,transform] duration-200 ease-(--ease-soft) ${open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-1 scale-[0.98] opacity-0"}`}>
            <li><Link href="/shop" className="block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white">Shop all</Link></li>
            {collections.map((c) => (
              <li key={c.slug}><Link href={`/shop?collection=${c.slug}`} className="block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-white">{c.name}</Link></li>
            ))}
            {SALE.enabled && <li><Link href={SALE.href} className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-sale transition-colors hover:bg-white">Sale</Link></li>}
            <li><Link href="/make-your-tee" className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-dark transition-colors hover:bg-white">Make your own tee ✍️</Link></li>
            <li><Link href="/journal" className="block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-white">Journal</Link></li>
            <li><Link href="/account" className="block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-white">Track your order</Link></li>
          </ul>
        </div>

        <Link href="/" aria-label={`${SITE.name} home`} className="justify-self-center rounded-sm">
          <Logo priority className="w-[112px] sm:w-[200px] lg:w-[330px]" />
        </Link>

        {/* Right: contact, WhatsApp, cart */}
        <div className="flex items-center justify-end gap-1 sm:gap-4">
          <Link href="/contact" className={`${link} hidden xl:inline`}>Contact us</Link>
          <button type="button" className={icon} onClick={() => setSearch((v) => !v)} aria-label="Search products" aria-expanded={search} aria-controls="site-search">
            {search ? <CloseIcon className="h-6 w-6" /> : <SearchIcon className="h-6 w-6" />}
          </button>
          <Link href="/account" className={`${icon} max-md:hidden`} aria-label="Track your order">
            <UserIcon className="h-6 w-6" />
          </Link>
          <a href={waLink()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="shrink-0 rounded-full">
            <img src="/images/brand/whatsapp.svg" alt="" className="h-8 w-8 sm:h-11 sm:w-11 lg:h-[52px] lg:w-[55px]" />
          </a>
          <button type="button" className={`${icon} relative`} onClick={() => openCart(true)} aria-label={`Open cart, ${ready ? count : 0} items`}>
            <BagIcon className="h-6 w-6" />
            {ready && count > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{count}</span>
            )}
          </button>
        </div>
      </div>

      <div id="site-search" hidden={!search} className="border-t border-white/30">
        <form action="/shop" role="search" className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-4 sm:px-[54px]">
          <label htmlFor="site-q" className="sr-only">Search products</label>
          <input id="site-q" name="q" type="search" placeholder="Search tees, hoodies, slogans…" maxLength={100} autoFocus={search} className="input h-11 rounded-full border-white bg-white" />
          <button className="h-11 shrink-0 rounded-full bg-ink px-6 text-sm font-semibold text-white hover:bg-black">Search</button>
        </form>
      </div>
    </header>
  );
}
