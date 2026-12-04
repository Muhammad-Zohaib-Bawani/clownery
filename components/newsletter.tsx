"use client";

import { useActionState, useId } from "react";
import { subscribe } from "@/app/actions";

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [state, action, pending] = useActionState(subscribe, null);
  const id = useId();
  return (
    <form action={action} noValidate>
      <label htmlFor={id} className={`label ${dark ? "text-neutral-300" : ""}`}>Email address</label>
      <div className="flex gap-2">
        <input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={`input rounded-full ${dark ? "border-white/25 bg-white/5 text-white placeholder:text-neutral-500 hover:border-white/50 focus:border-white aria-invalid:border-white aria-invalid:bg-white/10" : ""}`}
          aria-invalid={state?.ok === false}
          aria-describedby={`${id}-msg`}
        />
        <button className={dark ? "btn-light shrink-0 whitespace-nowrap" : "btn shrink-0 whitespace-nowrap"} disabled={pending}>
          {pending ? "…" : "Subscribe"}
        </button>
      </div>
      <p id={`${id}-msg`} role="status" className="mt-2 min-h-5 text-sm font-medium">
        {state?.message}
      </p>
    </form>
  );
}
