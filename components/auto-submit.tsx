"use client";

/** <select> that submits its form on change (no Apply button needed). Works as a normal select without JS. */
export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
