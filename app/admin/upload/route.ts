import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "@/lib/admin";

// Raster only: an uploaded SVG could carry script and would be served from our own origin.
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };
const MAX = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB

/**
 * Admin image upload. Returns { url } to put in an image field.
 * With SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY: Supabase Storage (needed on Vercel, whose filesystem is read-only).
 * Without them (local dev): public/images/uploads.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });

  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: "Use a JPG, PNG, WebP, AVIF or GIF image." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Image must be under 4 MB." }, { status: 400 });

  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, SUPABASE_BUCKET: bucket = "ProductImages" } = process.env;
  // Accept the Storage S3 endpoint too (https://<ref>.storage.supabase.co/storage/v1/s3): the REST API lives on https://<ref>.supabase.co.
  const base = url?.trim().replace(/\/+$/, "").replace(/\.storage\.supabase\.co(\/.*)?$/, ".supabase.co");

  if (base && key) {
    const res = await fetch(`${base}/storage/v1/object/${bucket}/products/${name}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, apikey: key, "Content-Type": file.type, "Cache-Control": "31536000" },
      body: bytes,
    });
    if (!res.ok) {
      console.error("upload failed", res.status, await res.text());
      return Response.json({ error: `Upload failed. Is there a public "${bucket}" bucket in Supabase Storage?` }, { status: 502 });
    }
    return Response.json({ url: `${base}/storage/v1/object/public/${bucket}/products/${name}` });
  }

  if (process.env.VERCEL) return Response.json({ error: "Image uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on Vercel." }, { status: 500 });
  const dir = path.join(process.cwd(), "public", "images", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return Response.json({ url: `/images/uploads/${name}` });
}
