import { db } from "@/lib/db";
import { ReviewForm } from "./review-form";

export const Stars = ({ n }: { n: number }) => (
  <span className="text-[#f5b301]" aria-label={`${n} out of 5 stars`}>
    {"★★★★★".slice(0, n)}
    <span className="text-line">{"★★★★★".slice(n)}</span>
  </span>
);

// ponytail: native horizontal scroll (swipe / trackpad / shift+wheel) instead of JS arrows.
// Approved reviews only. The home page is static, so it refreshes when admin approves or hides one (revalidatePath).
export async function Reviews() {
  const [items, stats] = await Promise.all([
    db.review.findMany({ where: { approved: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.review.aggregate({ where: { approved: true }, _avg: { rating: true }, _count: true }),
  ]);
  const avg = stats._avg.rating ?? 0;

  return (
    <section aria-labelledby="reviews-h" className="mx-auto max-w-[1067px] px-4 py-10 sm:px-12 sm:py-14" data-reveal>
      <ReviewForm>
        <div>
          <h2 id="reviews-h" className="text-2xl font-semibold tracking-[-0.02em] text-ink">Customer reviews</h2>
          {stats._count > 0 && (
            <p className="mt-1 flex items-center gap-2 text-sm text-muted">
              <strong className="text-base text-ink">{avg.toFixed(1)}</strong> <Stars n={Math.round(avg)} /> from {stats._count} {stats._count === 1 ? "review" : "reviews"}
            </p>
          )}
        </div>
      </ReviewForm>

      {items.length ? (
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {items.map((r) => (
            <li key={r.id} className="w-[85%] shrink-0 snap-start rounded-2xl bg-bone p-6 sm:w-[calc((100%-2rem)/2.6)]">
              <p className="font-semibold text-ink">{r.name}</p>
              {r.city && <p className="text-xs text-muted">{r.city}</p>}
              <p className="mt-4 text-lg"><Stars n={r.rating} /></p>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink">{r.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl bg-bone p-6 text-[15px] text-muted">
          No reviews yet. Bought something from us? Tell us how it went and you might end up right here.
        </p>
      )}
    </section>
  );
}
