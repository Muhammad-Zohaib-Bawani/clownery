"use client";

import { useActionState, useState } from "react";
import { submitReview } from "@/app/actions";
import { ArrowRight } from "./icons";

/** Heading row (children) with a "Write a review" button that opens the form underneath. */
export function ReviewForm({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [state, action, pending] = useActionState(submitReview, null);
  const err = state?.errors ?? {};
  // React clears the form after each submit; a failed one echoes the values back
  const val = (k: string) => (state?.ok ? undefined : state?.values?.[k]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {children}
        {!state?.ok && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="review-form"
            className="inline-flex h-11 items-center gap-3 rounded-lg bg-[#121a2b] px-5 text-sm font-semibold text-white transition-colors hover:bg-black"
          >
            {open ? "Close" : <>Write a review <ArrowRight className="h-4 w-4 -rotate-45" /></>}
          </button>
        )}
      </div>

      {state?.ok ? (
        <p role="status" className="mt-6 rounded-2xl bg-emerald-50 p-5 text-[15px] font-medium text-emerald-900">{state.message}</p>
      ) : (
        open && (
          <form id="review-form" action={action} noValidate className="mt-6 grid gap-4 rounded-2xl bg-bone p-5 sm:grid-cols-2 sm:p-6">
            {/* Honeypot: hidden from people, bots fill it in. */}
            <div aria-hidden className="absolute -left-[9999px]">
              <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="label">Your rating</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer">
                    <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
                    <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
                    <span aria-hidden className={`block rounded-md px-0.5 text-3xl leading-none transition-transform hover:scale-110 peer-focus-visible:outline-2 peer-focus-visible:outline-ink ${n <= rating ? "text-[#f5b301]" : "text-line"}`}>★</span>
                  </label>
                ))}
              </div>
              {err.rating && <p className="error">{err.rating}</p>}
            </fieldset>

            <div>
              <label htmlFor="rv-name" className="label">Name</label>
              <input id="rv-name" name="name" defaultValue={val("name")} maxLength={60} autoComplete="name" className="input bg-white" aria-invalid={!!err.name} aria-describedby={err.name ? "rv-name-err" : undefined} />
              {err.name && <p id="rv-name-err" className="error">{err.name}</p>}
            </div>
            <div>
              <label htmlFor="rv-city" className="label">City <span className="font-normal text-muted">(optional)</span></label>
              <input id="rv-city" name="city" defaultValue={val("city")} maxLength={60} autoComplete="address-level2" className="input bg-white" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rv-text" className="label">Your review</label>
              <textarea id="rv-text" name="text" defaultValue={val("text")} rows={4} maxLength={600} placeholder="Fit, fabric, print, delivery: how did it go?" className="input bg-white" aria-invalid={!!err.text} aria-describedby={err.text ? "rv-text-err" : undefined} />
              {err.text && <p id="rv-text-err" className="error">{err.text}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button className="btn h-11 px-6" disabled={pending}>{pending ? "Sending…" : "Submit review"}</button>
              <p className="text-xs text-muted">Reviews appear after a quick check by our team.</p>
              {state && !state.ok && <p role="alert" className="w-full text-sm font-semibold text-sale">{state.message}</p>}
            </div>
          </form>
        )
      )}
    </>
  );
}
