import type { Metadata } from "next";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you shop with Clownery.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <StaticPage title="Terms" intro="The fine print, in large print.">
      <h2>Orders</h2>
      <p>Placing an order is an offer to buy. We confirm every order by phone before shipping and may cancel orders we cannot verify or fulfil.</p>
      <h2>Prices and payment</h2>
      <p>All prices are in Pakistani Rupees and include applicable taxes. Payment is Cash on Delivery only. Prices may change without notice, but never after your order is placed.</p>
      <h2>Promo codes</h2>
      <p>One code per order. Codes have no cash value and cannot be applied to past orders.</p>
      <h2>Exchanges and returns</h2>
      <p>See our Shipping &amp; Returns page for full details.</p>
      <h2>Liability</h2>
      <p>Our products are clothing and home goods, not safety equipment. Please do not juggle the candle.</p>
      <p className="text-sm text-neutral-500">This is a template. Have it reviewed for your jurisdiction before launch.</p>
    </StaticPage>
  );
}
