// Single place for brand, currency and shipping settings.
// Size checkboxes in admin (all ticked for a new product). Sizes already on a product, e.g. "One Size", are added to the list.
export const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"];

export const SITE = {
  name: "Clownery",
  tagline: "Serious clothes for unserious people.",
  description:
    "Clownery is a Pakistani streetwear label making heavyweight hoodies, sweaters, outerwear and denim for Lahore, Karachi and Islamabad. Cash on Delivery nationwide.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  email: "hello@clownery.example",
  phone: "+92 322 2788793",
  whatsapp: "923222788793", // digits only, used for wa.me links
  address: "Lahore, Pakistan",
  social: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    facebook: "https://facebook.com/",
  },
};

// The only accent-coloured element on the site. Set `enabled: false` to hide it everywhere.
export const SALE = { enabled: true, label: "End of season sale – Up to 50% off", href: "/shop?sale=1" };

export const CURRENCY = {
  code: "PKR", // ISO code, used in JSON-LD
  symbol: "Rs.",
  locale: "en-US", // number grouping
  decimals: 0, // display decimals, e.g. Rs.1,599
};

export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FEE = 250;
export const MAX_QTY_PER_LINE = 10;

export const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"] as const;

export const PAGE_SIZE = 8;

export function formatPrice(amount: number) {
  return `${CURRENCY.symbol}${amount.toLocaleString(CURRENCY.locale, {
    minimumFractionDigits: CURRENCY.decimals,
    maximumFractionDigits: CURRENCY.decimals,
  })}`;
}

// Online payment by manual transfer: the customer sends the total, then adds the transaction ID and a screenshot at checkout.
// Check it arrived before confirming the order in admin. Account details are set in admin (/admin/payments).
export type PaymentId = "Easypaisa" | "Meezan";
export const PAYMENT_METHODS: { id: PaymentId; title: string; hint: string; numberLabel: string }[] = [
  { id: "Easypaisa", title: "Easypaisa", hint: "Send from the Easypaisa app or any bank app to this Easypaisa number.", numberLabel: "Easypaisa number" },
  { id: "Meezan", title: "Meezan Bank", hint: "Bank transfer (IBFT) to this account or IBAN.", numberLabel: "Account number / IBAN" },
];
/** A method with the account customers pay into (loaded from the database by paymentAccounts()). */
export type ActivePayment = (typeof PAYMENT_METHODS)[number] & { accountTitle: string; accountNumber: string };
export const paymentLabel = (id: string) => (id === "COD" ? "Cash on Delivery" : PAYMENT_METHODS.find((m) => m.id === id)?.title ?? id);

// Customer photos with their Clownery tees, shown on the home page. Hidden until `enabled` is true and photos are listed.
// Put the photos in public/images/community/ (or use full https:// URLs). Only post photos people agreed to share.
export const COMMUNITY: { enabled: boolean; items: { src: string; name: string; caption?: string }[] } = {
  enabled: false,
  items: [],
};

export const waLink = (text?: string) => `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
