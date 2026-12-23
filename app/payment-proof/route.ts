import { savePaymentProof, sniffImage } from "@/lib/storage";

const MAX = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB

/**
 * Public upload of a payment screenshot during checkout. Returns { name } for the order form.
 * Files go to private storage: only admins can view them (/admin/payment-proof/[name]).
 * ponytail: no rate limit; files are private, image-only and capped at 4 MB. Add per-IP limits if it gets abused.
 */
export async function POST(req: Request) {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Screenshot must be under 4 MB." }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniffImage(bytes);
  if (!ext) return Response.json({ error: "Please upload a JPG, PNG or WebP screenshot." }, { status: 400 });
  try {
    return Response.json({ name: await savePaymentProof(bytes, ext) });
  } catch (e) {
    console.error("payment proof upload failed", e);
    return Response.json({ error: "Couldn't upload the screenshot. Please try again." }, { status: 502 });
  }
}
