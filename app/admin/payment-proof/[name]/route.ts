import { isAdmin } from "@/lib/admin";
import { readPaymentProof } from "@/lib/storage";

/** Admin-only view of a customer's payment screenshot (stored privately). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isAdmin())) return new Response("Please log in to admin.", { status: 401 });
  const file = await readPaymentProof((await params).name);
  if (!file) return new Response("Screenshot not found.", { status: 404 });
  return new Response(file.body, { headers: { "Content-Type": file.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
