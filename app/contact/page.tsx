import type { Metadata } from "next";
import { SITE } from "@/lib/config";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about an order, sizing or exchanges? Get in touch with the Clownery team.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <StaticPage title="Contact" intro="Questions, compliments or complaints about our jokes? We read everything.">
      <div className="not-prose grid gap-4 sm:grid-cols-3">
        {[
          ["Email", SITE.email, `mailto:${SITE.email}`],
          ["Phone / WhatsApp", SITE.phone, `tel:${SITE.phone.replace(/\s/g, "")}`],
          ["Studio", SITE.address, null],
        ].map(([label, value, href]) => (
          <div key={label} className="border-[3px] border-black p-5">
            <p className="label">{label}</p>
            {href ? <a href={href} className="text-lg font-medium underline">{value}</a> : <p className="text-lg font-medium">{value}</p>}
          </div>
        ))}
      </div>
      <h2>Hours</h2>
      <p>Monday to Saturday, 10am to 6pm. We reply to every message within one working day.</p>
      <h2>About an order?</h2>
      <p>Include your order number (it starts with CLN-) so we can find it quickly.</p>
    </StaticPage>
  );
}
