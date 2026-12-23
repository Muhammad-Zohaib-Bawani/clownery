import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PROOF_NAME } from "./validation";

/** Supabase Storage REST credentials, or null (local dev without keys). Server only: uses the service_role key. */
export function supabase() {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) return null;
  // Accept the Storage S3 endpoint too (https://<ref>.storage.supabase.co/storage/v1/s3): the REST API lives on https://<ref>.supabase.co.
  const base = url.trim().replace(/\/+$/, "").replace(/\.storage\.supabase\.co(\/.*)?$/, ".supabase.co");
  return { base, headers: { Authorization: `Bearer ${key}`, apikey: key } };
}

// ---- Payment screenshots (bank details). The site only shows them to admins, via /admin/payment-proof/[name]. ----
// They share the product images bucket (folder payment-proofs/). That bucket is public, so a file opens for anyone
// holding its exact URL; names carry 64 random bits and are never shown to customers.
// ponytail: single public bucket by owner's choice; move proofs to a private bucket if that ever matters.

const PROOF_PATH = (name: string) => `${process.env.SUPABASE_BUCKET || "ProductImages"}/payment-proofs/${name}`;
const PROOF_DIR = path.join(process.cwd(), ".data", "payment-proofs"); // local fallback, outside public/ and git
const PROOF_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

/** Real file type from the first bytes (the browser-sent type can't be trusted on a public upload). */
export function sniffImage(b: Buffer): keyof typeof PROOF_TYPES | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

/** Stores a payment screenshot, returns its name (saved on the order). Throws on storage errors. */
export async function savePaymentProof(bytes: Buffer, ext: keyof typeof PROOF_TYPES) {
  const name = `${Date.now().toString(36)}-${randomBytes(8).toString("hex")}.${ext}`;
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.base}/storage/v1/object/${PROOF_PATH(name)}`, {
      method: "POST",
      headers: { ...sb.headers, "Content-Type": PROOF_TYPES[ext] },
      body: new Uint8Array(bytes),
    });
    if (!res.ok) throw new Error(`proof upload ${res.status}: ${await res.text()}`);
  } else {
    if (process.env.VERCEL) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed on Vercel");
    await mkdir(PROOF_DIR, { recursive: true });
    await writeFile(path.join(PROOF_DIR, name), bytes);
  }
  return name;
}

/** Reads a payment screenshot for the admin viewer, or null if missing. */
export async function readPaymentProof(name: string) {
  if (!PROOF_NAME.test(name)) return null;
  const type = PROOF_TYPES[name.split(".").pop() as keyof typeof PROOF_TYPES];
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.base}/storage/v1/object/authenticated/${PROOF_PATH(name)}`, { headers: sb.headers, cache: "no-store" });
    return res.ok ? { body: await res.arrayBuffer(), type } : null;
  }
  try {
    return { body: new Uint8Array(await readFile(path.join(PROOF_DIR, name))), type };
  } catch {
    return null;
  }
}
