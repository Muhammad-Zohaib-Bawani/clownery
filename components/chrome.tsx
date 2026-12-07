import Image from "next/image";
import Link from "next/link";
import { SITE, waLink } from "@/lib/config";
import type { NavCollection } from "@/lib/db";
import guineaPig from "@/public/images/brand/guinea-pig.png";
import { Logo } from "./header";

const HELP_LINKS = [
  { href: "/account", label: "Track your order" },
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/contact", label: "Contact us" },
  { href: "/about", label: "About us" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
];

const ICONS = [
  { href: SITE.social.facebook, label: "Facebook and Instagram", src: "/images/brand/meta.svg", external: true },
  { href: `tel:${SITE.phone.replace(/\s/g, "")}`, label: `Call ${SITE.phone}`, src: "/images/brand/phone.svg" },
  { href: waLink(), label: "WhatsApp", src: "/images/brand/whatsapp-outline.svg", external: true },
  { href: `mailto:${SITE.email}`, label: `Email ${SITE.email}`, src: "/images/brand/mail.svg" },
];

export function Footer({ collections }: { collections: NavCollection[] }) {
  const shopLinks = [{ href: "/shop", label: "Shop all" }, ...collections.slice(0, 6).map((c) => ({ href: `/shop?collection=${c.slug}`, label: c.name }))];
  const a = "uppercase text-[#1e1e1e] underline-offset-4 hover:underline";
  return (
    <footer className="relative mt-16 overflow-hidden bg-paper sm:mt-[72px]">
      <div className="relative mx-auto max-w-[1280px] px-6 sm:px-[70px]">
        <nav aria-label="Footer" className="grid max-w-[560px] grid-cols-2 gap-8 pt-16 text-sm leading-[1.39] sm:pt-[133px] sm:text-lg">
          <ul className="space-y-3.5">
            {shopLinks.map((l) => <li key={l.href}><Link href={l.href} className={a}>{l.label}</Link></li>)}
          </ul>
          <ul className="space-y-3.5 text-right">
            {HELP_LINKS.map((l) => <li key={l.href}><Link href={l.href} className={a}>{l.label}</Link></li>)}
          </ul>
        </nav>

        <Logo className="mt-12 w-[260px] pb-8 sm:mt-7 sm:w-[569px] sm:pb-[73px]" />

        {/* Mascot: overlaps the bottom bar like the Figma design. Hidden on small phones to keep links readable. */}
        <Image
          src={guineaPig}
          alt=""
          sizes="(min-width: 1024px) 421px, 40vw"
          className="pointer-events-none absolute bottom-0 right-0 z-10 hidden w-[44%] max-w-[421px] translate-y-6 sm:block lg:right-10"
        />
      </div>

      <div className="relative bg-brand-gradient">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-4 px-6 py-6 text-white sm:flex-row sm:justify-between sm:px-[57px] sm:py-7">
          <p className="text-sm font-light tracking-[-0.01em] sm:text-lg">
            {SITE.name}® | All Rights Reserved. Copyright © 2020 – {new Date().getFullYear()}
          </p>
          <ul className="flex items-center gap-8" aria-label="Contact and social">
            {ICONS.map((i) => (
              <li key={i.label}>
                <a href={i.href} aria-label={i.label} {...(i.external ? { target: "_blank", rel: "noopener" } : {})} className="block rounded-sm transition-opacity hover:opacity-80">
                  <img src={i.src} alt="" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
