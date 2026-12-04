"use client";

import { useActionState } from "react";
import { Logo } from "@/components/header";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-white to-sky px-4">
      <form action={action} className="w-full max-w-sm space-y-6 rounded-3xl bg-white p-8 shadow-[0_24px_60px_rgba(64,87,147,0.25)]">
        <div className="text-center">
          <Logo className="mx-auto w-[180px]" priority />
          <h1 className="mt-4 text-lg font-semibold text-ink">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Orders, products and journal.</p>
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="input" aria-invalid={!!state?.message} aria-describedby={state?.message ? "pw-err" : undefined} />
          {state?.message && <p id="pw-err" className="error" role="alert">{state.message}</p>}
        </div>
        <button className="btn w-full" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
        <a href="/" className="block text-center text-sm text-muted underline-offset-4 hover:underline">← Back to store</a>
      </form>
    </div>
  );
}
