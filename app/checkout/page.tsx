import { paymentAccounts } from "@/lib/db";
import { CheckoutForm } from "./checkout-form";

// Static page; saving payment accounts in admin revalidates it.
export default async function CheckoutPage() {
  return <CheckoutForm online={await paymentAccounts()} />;
}
