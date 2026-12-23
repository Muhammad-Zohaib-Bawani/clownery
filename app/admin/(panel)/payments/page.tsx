import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { PAYMENT_METHODS } from "@/lib/config";
import { PaymentAccountForm } from "@/components/admin-forms";
import { PageHeader } from "@/components/admin-ui";

export default async function AdminPayments() {
  await requireAdmin();
  const rows = await db.paymentAccount.findMany();
  return (
    <>
      <PageHeader
        title="Payments"
        sub="Cash on Delivery is always on. Switch on Easypaisa or Meezan Bank to let customers pay by transfer: they add the transaction ID and a screenshot, and you confirm it arrived before shipping."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {PAYMENT_METHODS.map((m) => (
          <PaymentAccountForm key={m.id} method={{ id: m.id, title: m.title, numberLabel: m.numberLabel }} saved={rows.find((r) => r.id === m.id)} />
        ))}
      </div>
    </>
  );
}
