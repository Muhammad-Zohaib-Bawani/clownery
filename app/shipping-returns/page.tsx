import type { Metadata } from "next";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatPrice } from "@/lib/config";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "Cash on Delivery nationwide, 2 to 5 day delivery and easy 7-day exchanges. Read the Clownery shipping and returns policy.",
  alternates: { canonical: "/shipping-returns" },
};

export default function Shipping() {
  return (
    <StaticPage title="Shipping & Returns" intro="Fast delivery, cash payment, easy exchanges. No circus.">
      <h2>Delivery</h2>
      <p>
        We deliver nationwide in 2 to 5 working days. Delivery costs {formatPrice(SHIPPING_FEE)} and is free on orders
        over {formatPrice(FREE_SHIPPING_THRESHOLD)}.
      </p>
      <h2>Cash on Delivery</h2>
      <p>Every order is Cash on Delivery. We call to confirm your order, then you pay the rider in cash when your parcel arrives.</p>
      <h2>Exchanges</h2>
      <p>
        Wrong size? Exchange any unworn, unwashed item with tags attached within 7 days of delivery. Message us with your order
        number and we will arrange a pickup. The first exchange on every order is free.
      </p>
      <h2>Returns and refunds</h2>
      <p>
        If an item arrives damaged or incorrect, tell us within 48 hours and we will replace it or refund you in full. Change of
        mind returns are accepted within 7 days, minus the delivery fee.
      </p>
    </StaticPage>
  );
}
