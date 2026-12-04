"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="container-x flex justify-center py-20">
      <form action={action} className="w-full max-w-sm space-y-5 border-[3px] border-black p-8">
        <h1 className="text-3xl font-normal">Admin</h1>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" aria-invalid={!!state?.message} aria-describedby={state?.message ? "pw-err" : undefined} />
          {state?.message && <p id="pw-err" className="error" role="alert">{state.message}</p>}
        </div>
        <button className="btn w-full" disabled={pending}>{pending ? "Checking…" : "Log in"}</button>
      </form>
    </div>
  );
}
