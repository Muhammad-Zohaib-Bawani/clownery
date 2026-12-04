import type { Metadata } from "next";
import { SITE } from "@/lib/config";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Clownery collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <StaticPage title="Privacy" intro="We collect only what we need to deliver your order. We never sell it.">
      <h2>What we collect</h2>
      <p>When you order: your name, email, phone number, delivery address and order notes. When you sign up for the newsletter: your email address.</p>
      <h2>How we use it</h2>
      <p>To confirm, deliver and support your order, and, if you subscribed, to send occasional news. We share delivery details only with our courier partners.</p>
      <h2>Cookies and storage</h2>
      <p>Your cart is saved in your browser&apos;s local storage so it survives a refresh. We do not use advertising trackers.</p>
      <h2>Your rights</h2>
      <p>Ask us to see, correct or delete your data at any time by emailing {SITE.email}. Unsubscribe from emails using the link in any message.</p>
      <p className="text-sm text-neutral-500">This is a template policy. Have it reviewed for your jurisdiction before launch.</p>
    </StaticPage>
  );
}
