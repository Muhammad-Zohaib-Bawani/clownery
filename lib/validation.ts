import { z } from "zod";
import { MAX_QTY_PER_LINE } from "./config";

// Used by the checkout form (client) and placeOrder (server).
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100, "Name is too long."),
  email: z.string().trim().pipe(z.email("Please enter a valid email address.")).pipe(z.string().max(200)),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{6,18}$/, "Please enter a valid phone number, e.g. 0300 1234567."),
  address1: z.string().trim().min(5, "Please enter your street address.").max(200, "Address is too long."),
  address2: z.string().trim().max(200, "Address is too long.").default(""),
  city: z.string().trim().min(2, "Please enter your city.").max(100),
  province: z.string().trim().min(2, "Please enter your province or state.").max(100),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/, "Please enter a valid postal code."),
  country: z.string().trim().min(2, "Please enter your country.").max(100),
  notes: z.string().trim().max(500, "Notes must be under 500 characters.").default(""),
});
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutField = keyof CheckoutInput;

export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(50),
      size: z.string().min(1).max(30),
      quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
    }),
  )
  .min(1, "Your cart is empty.")
  .max(50);

export const emailSchema = z.string().trim().pipe(z.email("Please enter a valid email address.")).pipe(z.string().max(200));

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
