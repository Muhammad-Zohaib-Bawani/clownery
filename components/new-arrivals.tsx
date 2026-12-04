"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CardProduct } from "@/lib/db";
import { ProductCard } from "./product-card";
import { ChevronLeft, ChevronRight } from "./icons";

type Tab = { slug: string; name: string; products: CardProduct[] };

/** Pill tabs + horizontal carousel. Native scroll-snap gives touch swipe; buttons and arrow keys work too. */
export function NewArrivals({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [edges, setEdges] = useState({ start: true, end: false });
  const id = useId();

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    update();
  }, [active, update]);

  useEffect(() => {
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scroll = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + tabs.length) % tabs.length;
    setActive(n);
    tabRefs.current[n]?.focus();
  };

  const tab = tabs[active];
  const circle = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink transition-colors duration-200 hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-25";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="tablist" aria-label="New arrivals by category" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {tabs.map((t, i) => (
            <button
              key={t.slug}
              ref={(el) => { tabRefs.current[i] = el; }}
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onTabKey(e, i)}
              className="chip"
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={circle} onClick={() => scroll(-1)} disabled={edges.start} aria-label="Previous products" aria-controls={`${id}-panel`}>
            <ChevronLeft />
          </button>
          <button type="button" className={circle} onClick={() => scroll(1)} disabled={edges.end} aria-label="Next products" aria-controls={`${id}-panel`}>
            <ChevronRight />
          </button>
        </div>
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} className="mt-8">
        {tab.products.length === 0 ? (
          <p className="rounded-card bg-bone p-10 text-center text-muted">New pieces landing soon.</p>
        ) : (
          <ul
            ref={track}
            onScroll={update}
            aria-label={`${tab.name}, ${tab.products.length} products`}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:scroll-px-0 sm:gap-6 sm:px-0"
          >
            {tab.products.map((p, i) => (
              <li key={p.id} className="w-[calc((100%-12px)/2)] shrink-0 snap-start sm:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)]">
                <ProductCard p={p} priority={i < 2} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
