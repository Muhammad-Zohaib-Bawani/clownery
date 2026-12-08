import type { Metadata } from "next";
import { SITE, waLink } from "@/lib/config";
import { StaticPage } from "@/components/static-page";
import { WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about an order, sizing or exchanges? Get in touch with the Clownery team.",
  alternates: { canonical: "/contact" },
};

const CARDS: [string, string, string | null][] = [
  ["Email", SITE.email, `mailto:${SITE.email}`],
  ["Phone", SITE.phone, `tel:${SITE.phone.replace(/\s/g, "")}`],
  ["Studio", SITE.address, null],
];

export default function Contact() {
  return (
    <StaticPage title="Contact" intro="Questions, compliments or complaints about our jokes? We read everything.">
      <a href={waLink("Hi Clownery!")} target="_blank" rel="noopener" className="btn mb-6 h-14 w-full gap-2 text-base !text-white !no-underline shadow-[0_12px_28px_-12px_rgba(64,87,147,0.8)]">
        <WhatsAppIcon className="h-5 w-5" /> Chat with us on WhatsApp
      </a>
      <ul className="mb-8 grid gap-3 sm:grid-cols-3">
        {CARDS.map(([label, value, href]) => (
          <li key={label} className="soft p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">{label}</p>
            {href ? <a href={href} className="mt-1 block break-words text-sm">{value}</a> : <p className="!mb-0 mt-1 text-sm font-semibold text-ink">{value}</p>}
          </li>
        ))}
      </ul>
      <h2>Hours</h2>
      <p>Monday to Saturday, 10am to 6pm. We reply to every message within one working day.</p>
      <h2>About an order?</h2>
      <p>Include your order number (it starts with CLN-) so we can find it quickly.</p>
    </StaticPage>
  );
}
