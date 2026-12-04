import { REVIEWS, waLink } from "@/lib/config";
import { ArrowRight } from "./icons";

const Stars = ({ n }: { n: number }) => (
  <span className="text-[#f5b301]" aria-label={`${n} out of 5 stars`}>
    {"★★★★★".slice(0, n)}
    <span className="text-line">{"★★★★★".slice(n)}</span>
  </span>
);

// ponytail: native horizontal scroll (swipe / trackpad / shift+wheel) instead of JS arrows.
export function Reviews() {
  const { items } = REVIEWS;
  const avg = items.length ? items.reduce((s, r) => s + r.rating, 0) / items.length : 0;
  const href = REVIEWS.writeUrl || waLink("Hi Clownery! I want to leave a review:");

  return (
    <section aria-labelledby="reviews-h" className="mx-auto max-w-[1067px] px-4 py-10 sm:px-12 sm:py-14" data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-h" className="text-2xl font-semibold tracking-[-0.02em] text-ink">Customer reviews</h2>
          {items.length > 0 && (
            <p className="mt-1 flex items-center gap-2 text-sm text-muted">
              <strong className="text-base text-ink">{avg.toFixed(1)}</strong> <Stars n={Math.round(avg)} /> from {items.length} reviews
            </p>
          )}
        </div>
        <a href={href} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-3 rounded-lg bg-[#121a2b] px-5 text-sm font-semibold text-white transition-colors hover:bg-black">
          Write a review <ArrowRight className="h-4 w-4 -rotate-45" />
        </a>
      </div>

      {items.length ? (
        <ul className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {items.map((r, i) => (
            <li key={i} className="w-[85%] shrink-0 snap-start rounded-2xl bg-bone p-6 sm:w-[calc((100%-2rem)/2.6)]">
              <p className="font-semibold text-ink">{r.name}</p>
              {r.role && <p className="text-xs text-muted">{r.role}</p>}
              <p className="mt-4 text-lg"><Stars n={r.rating} /></p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">{r.text}</p>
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
