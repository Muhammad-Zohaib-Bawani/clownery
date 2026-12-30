import { z } from "zod";
import { MAX_QTY_PER_LINE, type PaymentId } from "./config";
import { ALIGNS, CUSTOM_MAX, INKS, POS, PRINT_FONTS, TEE_TEXT_MAX, TEXT_SIZES, stripEmoji, type PrintFontId } from "./print";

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
  // Online methods are only accepted when configured (see placeOrder).
  payment: z.enum(["COD", "Easypaisa", "Meezan"] satisfies ("COD" | PaymentId)[]).default("COD"),
  // Transaction ID the customer gets after an Easypaisa / bank transfer.
  paymentRef: z.string().trim().max(40, "Transaction ID is too long.").default(""),
  // Name returned by /payment-proof after the screenshot upload.
  paymentProof: z.string().max(60).default(""),
})
  .refine((d) => d.payment === "COD" || d.paymentRef.length >= 4, { path: ["paymentRef"], message: "Enter the transaction ID from your payment." })
  .refine((d) => d.payment === "COD" || PROOF_NAME.test(d.paymentProof), { path: ["paymentProof"], message: "Upload a screenshot of your payment." });

/** Stored payment screenshot names (also guards the admin viewer against path tricks). */
export const PROOF_NAME = /^[a-z0-9]{6,12}-[0-9a-f]{16}\.(jpg|png|webp)$/;
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutField = keyof CheckoutInput;

// One printed side of a custom tee; an empty text means that side is blank.
const teePrintSchema = z.object({
  text: z.string().trim().max(TEE_TEXT_MAX, `Tee text must be ${TEE_TEXT_MAX} characters or less.`).refine((t) => stripEmoji(t) === t, "Emojis can't be printed. Please remove them from your tee."),
  ink: z.string().refine((h) => INKS.some((i) => i.hex === h), "Please pick an available text colour for your tee."),
  size: z.number().int().min(0).max(TEXT_SIZES.length - 1),
  font: z.number().int().min(0).max(PRINT_FONTS.length - 1),
  caps: z.boolean(),
  italic: z.boolean(),
  align: z.enum(ALIGNS),
  y: z.number().min(POS.min).max(POS.max),
});

export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(50),
      size: z.string().min(1).max(30),
      color: z.string().max(40).default(""),
      custom: z
        .object({
          text: z.string().trim().min(1, "Custom text is empty.").max(CUSTOM_MAX, `Custom text must be ${CUSTOM_MAX} characters or less.`).refine((t) => stripEmoji(t) === t, "Emojis can't be printed. Please remove them from your custom text."),
          font: z.enum(["clownery", "marker", "condensed", "clean"] satisfies PrintFontId[]),
          side: z.enum(["front", "back"]),
        })
        .optional(),
      design: z
        .object({ front: teePrintSchema, back: teePrintSchema })
        .refine((d) => d.front.text || d.back.text, "Add some text to your custom tee.")
        .optional(),
      quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
    }),
  )
  .min(1, "Your cart is empty.")
  .max(50);

// Customer review form on the home page (shown only after admin approval).
export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(60, "Name is too long."),
  city: z.string().trim().max(60, "City is too long.").default(""),
  rating: z.coerce.number({ error: "Pick a star rating." }).int().min(1, "Pick a star rating.").max(5),
  text: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(600, "Keep it under 600 characters."),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
