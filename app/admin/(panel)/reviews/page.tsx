import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { deleteReview, setReviewApproved } from "../../actions";
import { ConfirmButton } from "@/components/admin-forms";
import { Empty, PageHeader } from "@/components/admin-ui";
import { Stars } from "@/components/reviews";

export default async function AdminReviews() {
  await requireAdmin();
  // Waiting ones first, newest first within each group.
  const reviews = await db.review.findMany({ orderBy: [{ approved: "asc" }, { createdAt: "desc" }], take: 200 });
  const waiting = reviews.filter((r) => !r.approved).length;

  return (
    <>
      <PageHeader title="Reviews" sub={waiting ? `${waiting} waiting for approval. Approved reviews show on the home page.` : "Approved reviews show on the home page."} />
      {reviews.length === 0 ? (
        <Empty>No reviews yet. Customers can write one from the home page.</Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(23,18,53,0.06),0_0_0_1px_rgba(23,18,53,0.05)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{r.name}</p>
                  <p className="text-xs text-muted">{[r.city, r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ")}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.approved ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
                  {r.approved ? "Live" : "Waiting"}
                </span>
              </div>
              <p className="mt-3 text-lg"><Stars n={r.rating} /></p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">{r.text}</p>
              <div className="mt-auto flex gap-1 pt-4 text-sm">
                <form action={setReviewApproved}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="approved" value={String(!r.approved)} />
                  <button className={r.approved ? "rounded-lg px-3 py-1.5 font-medium hover:bg-bone" : "btn h-9 px-4 text-sm"}>{r.approved ? "Hide" : "Approve"}</button>
                </form>
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message={`Delete the review by ${r.name}?`}>Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
