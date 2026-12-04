"use client";

import { usePathname } from "next/navigation";

/** Hides store chrome (header, footer) inside /admin, which has its own shell. */
export function StoreOnly({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
