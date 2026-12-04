import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "clownery_admin";

// Cookie holds a hash of the password, so changing ADMIN_PASSWORD logs everyone out.
// ponytail: single shared password; swap for real user accounts if more than one admin needs auditing.
const token = () => {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHash("sha256").update(`clownery-admin:${pw}`).digest("hex") : null;
};

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function isAdmin() {
  const t = token();
  const c = (await cookies()).get(COOKIE)?.value;
  return !!t && !!c && safeEqual(c, t);
}

/** Call at the top of every admin page AND every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function logIn(password: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || !safeEqual(password, pw)) return false;
  (await cookies()).set(COOKIE, token()!, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return true;
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
