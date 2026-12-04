"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, SALE, SITE } from "@/lib/config";
import { useCart } from "./cart";
import { BagIcon, ChevronDown, ChevronLeft, ChevronRight, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "./icons";

export function Logo({ className = "" }: { className?: string }) {
  return <span className={`font-logo uppercase leading-none tracking-[0.01em] ${className}`}>{SITE.name}</span>;
}

/** Thin black bar; arrows rotate messages, auto-advances every 5s, pauses on hover/focus. */
export function AnnouncementBar() {
  const msgs = SITE.announcements;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || msgs.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % msgs.length), 5000);
    return () => clearInterval(t);
  }, [paused, msgs.length]);
  const go = (d: number) => setI((n) => (n + d + msgs.length) % msgs.length);

  return (
    <div
      className="on-dark flex h-10 items-center justify-center gap-6 bg-ink text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <button type="button" onClick={() => go(-1)} className="rounded-full p-1 opacity-80 hover:opacity-100" aria-label="Previous announcement">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <p className="w-56 text-center text-xs font-medium uppercase tracking-[0.04em] sm:w-72" aria-live={paused ? "polite" : "off"}>
        {msgs[i]}
      </p>
      <button type="button" onClick={() => go(1)} className="rounded-full p-1 opacity-80 hover:opacity-100" aria-label="Next announcement">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { count, ready, setOpen: openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false); // mobile drawer
  const [cats, setCats] = useState(false); // desktop dropdown
  const [search, setSearch] = useState(false);
  const catsRef = useRef<HTMLLIElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const searchId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation.
  useEffect(() => {
    setMenu(false);
    setCats(false);
    setSearch(false);
  }, [pathname]);

  // Escape closes; click outside closes the dropdown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setCats(false);
      setSearch(false);
      setMenu(false);
    };
    const onClick = (e: MouseEvent) => {
      if (catsRef.current && !catsRef.current.contains(e.target as Node)) setCats(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      document.body.style.overflow = "";
      menuBtn.current?.focus();
    };
  }, [menu]);

  const solid = !isHome || scrolled || search || cats;
  const link = "text-sm tracking-[-0.011em] underline-offset-[6px] hover:underline";

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,color,box-shadow] duration-300 ${
        solid ? "bg-paper text-ink shadow-[0_1px_0_var(--color-line)]" : "on-dark bg-transparent text-white"
      }`}
    >
      <div className="container-x grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center gap-4 lg:grid-cols-[auto_1fr_auto]">
        {/* Left: hamburger (mobile) + logo */}
        <div className="flex items-center gap-1">
          <button ref={menuBtn} type="button" className="icon-btn -ml-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} aria-controls="mobile-menu">
            <MenuIcon />
          </button>
          <Link href="/" aria-label={`${SITE.name} home`} className="hidden rounded-sm lg:block">
            <Logo className="text-[28px]" />
          </Link>
        </div>
        <Link href="/" aria-label={`${SITE.name} home`} className="rounded-sm lg:hidden">
          <Logo className="text-2xl" />
        </Link>

        {/* Center nav (desktop) */}
        <nav aria-label="Main" className="hidden justify-center lg:flex">
          <ul className="flex items-center gap-8">
            <li ref={catsRef} className="relative">
              <button type="button" className={`${link} inline-flex items-center gap-1`} aria-expanded={cats} aria-controls="cat-menu" onClick={() => setCats((v) => !v)}>
                Shop By Category <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${cats ? "rotate-180" : ""}`} />
              </button>
              <ul
                id="cat-menu"
                hidden={!cats}
                className="absolute left-1/2 top-full mt-4 w-64 -translate-x-1/2 rounded-2xl bg-paper p-2 text-ink shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
              >
                {CATEGORIES.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop?category=${c.slug}`} className="block rounded-xl px-4 py-2.5 text-sm hover:bg-bone">{c.name}</Link>
                  </li>
                ))}
                <li><Link href="/shop" className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-bone">Shop all</Link></li>
              </ul>
            </li>
            <li><Link href="/shop" className={link}>New Arrivals</Link></li>
            {SALE.enabled && (
              <li>
                <Link href={SALE.href} className={`text-sm font-medium text-sale underline-offset-[6px] hover:underline ${solid ? "" : "rounded-full bg-white px-3 py-1.5"}`}>
                  {SALE.label}
                </Link>
              </li>
            )}
          </ul>
        </nav>

        {/* Right icons */}
        <div className="flex items-center justify-end">
          <button type="button" className="icon-btn" onClick={() => setSearch((v) => !v)} aria-label="Search" aria-expanded={search} aria-controls={searchId}>
            {search ? <CloseIcon /> : <SearchIcon />}
          </button>
          <Link href="/account" className="icon-btn hidden sm:inline-flex" aria-label="Account and order tracking">
            <UserIcon />
          </Link>
          <button type="button" className="icon-btn relative -mr-2" onClick={() => openCart(true)} aria-label={`Open cart, ${ready ? count : 0} items`}>
            <BagIcon />
            {ready && count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium text-white ring-2 ring-paper">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Search panel */}
      <div id={searchId} hidden={!search} className="border-t border-line bg-paper text-ink">
        <form action="/shop" role="search" className="container-x flex items-center gap-3 py-4">
          <label htmlFor={`${searchId}-q`} className="sr-only">Search products</label>
          <input id={`${searchId}-q`} name="q" type="search" placeholder="Search hoodies, jeans, jackets…" className="input" maxLength={100} autoFocus={search} />
          <button className="btn shrink-0">Search</button>
        </form>
      </div>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? "" : "pointer-events-none"}`} inert={!menu} aria-hidden={!menu}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${menu ? "opacity-100" : "opacity-0"}`} onClick={() => setMenu(false)} />
        <div
          id="mobile-menu"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper text-ink transition-transform duration-300 ease-(--ease-soft) ${menu ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-(--header-h) items-center justify-between border-b border-line px-4">
            <Logo className="text-2xl" />
            <button type="button" className="icon-btn -mr-2" onClick={() => setMenu(false)} aria-label="Close menu">
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.06em] text-muted">Shop by category</p>
            <ul className="mb-6">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop?category=${c.slug}`} className="flex items-center justify-between py-3 text-xl tracking-[-0.03em]">
                    {c.name} <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="space-y-1 border-t border-line pt-6">
              <li><Link href="/shop" className="block py-2 text-base">New Arrivals</Link></li>
              {SALE.enabled && <li><Link href={SALE.href} className="block py-2 text-base font-medium text-sale">{SALE.label}</Link></li>}
              <li><Link href="/journal" className="block py-2 text-base">Journal</Link></li>
              <li><Link href="/account" className="block py-2 text-base">Track your order</Link></li>
              <li><Link href="/contact" className="block py-2 text-base">Contact</Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
