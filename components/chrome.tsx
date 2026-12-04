import Link from "next/link";
import { CATEGORIES, SITE } from "@/lib/config";
import { Newsletter } from "./newsletter";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./header";

const COLS = [
  {
    title: "Shop",
    links: [{ href: "/shop", label: "New Arrivals" }, ...CATEGORIES.slice(0, 5).map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name }))],
  },
  {
    title: "Customer care",
    links: [
      { href: "/account", label: "Track your order" },
      { href: "/shipping-returns", label: "Shipping & delivery" },
      { href: "/shipping-returns#exchanges", label: "Exchanges" },
      { href: "/contact", label: "Contact us" },
      { href: "/journal", label: "Journal" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/shipping-returns", label: "Shipping & Returns" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/about", label: "About Clownery" },
    ],
  },
];

const SOCIAL = [
  { href: SITE.social.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: SITE.social.tiktok, label: "TikTok", Icon: TikTokIcon },
  { href: SITE.social.facebook, label: "Facebook", Icon: FacebookIcon },
];

export function Footer() {
  const a = "text-sm text-neutral-300 transition-colors hover:text-white";
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="container-x grid gap-12 pb-12 pt-16 lg:grid-cols-[1.2fr_2fr] lg:gap-16 lg:pt-24">
        <div className="max-w-md">
          <h2 className="text-3xl tracking-[-0.035em] sm:text-4xl">Get first dibs on every drop.</h2>
          <p className="mt-3 text-sm text-neutral-400">New collections, restocks and the occasional joke. No spam.</p>
          <div className="mt-6">
            <Newsletter dark />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {COLS.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.06em] text-neutral-400">{col.title}</h2>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}><Link href={l.href} className={a}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.06em] text-neutral-400">Contact</h2>
            <ul className="space-y-2.5">
              <li>
                <a href={`https://wa.me/${SITE.whatsapp}`} className={`${a} inline-flex items-center gap-2`} rel="noopener" target="_blank">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
                </a>
              </li>
              <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className={a}>{SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.email}`} className={a}>{SITE.email}</a></li>
              <li className="text-sm text-neutral-400">Mon–Sat, 10am–6pm</li>
            </ul>
            <ul className="mt-6 flex gap-2" aria-label="Social media">
              {SOCIAL.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={label} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-colors hover:bg-white hover:text-ink">
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="container-x flex flex-col gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-xs text-neutral-400">
          <span>We accept</span>
          {/* ponytail: checkout is Cash on Delivery only, so only COD is listed. Add bank/card badges when those go live. */}
          <span className="rounded-full border border-white/25 px-3 py-1 font-medium text-white">Cash on Delivery</span>
        </div>
        <p className="text-xs text-neutral-400">© {new Date().getFullYear()} {SITE.name}. Made in Pakistan.</p>
      </div>

      <div className="container-x overflow-hidden pb-6" aria-hidden>
        <Logo className="block text-center text-[23vw] leading-[0.8] text-white/[0.06] lg:text-[20vw] 2xl:text-[288px]" />
      </div>
    </footer>
  );
}
