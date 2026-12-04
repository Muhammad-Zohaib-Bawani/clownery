// Single place for brand, currency and shipping settings.
export const SITE = {
  name: "Clownery",
  tagline: "Serious clothes for unserious people.",
  description:
    "Clownery is a Pakistani streetwear label making heavyweight hoodies, sweaters, outerwear and denim for Lahore, Karachi and Islamabad. Cash on Delivery nationwide.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  email: "hello@clownery.example",
  phone: "+92 300 0000000",
  whatsapp: "923000000000", // digits only, used for wa.me links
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
  decimals: 2, // display decimals, e.g. Rs.3,490.00
};

export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FEE = 250;
export const MAX_QTY_PER_LINE = 10;

export const CATEGORIES = [
  { slug: "hoodies", name: "Hoodies & Sweatshirts", blurb: "Heavy fleece, boxy cuts." },
  { slug: "sweaters", name: "Sweaters & Cardigans", blurb: "Knits for cold Lahore nights." },
  { slug: "outerwear", name: "Outerwear", blurb: "Jackets built to be lived in." },
  { slug: "jeans", name: "Jeans", blurb: "Rigid denim, relaxed fits." },
  { slug: "tees", name: "Tees", blurb: "Heavyweight, boxy, quietly loud." },
  { slug: "accessories", name: "Accessories", blurb: "Caps, totes, socks." },
  { slug: "home", name: "Home", blurb: "Mugs, candles, throws." },
] as const;

export const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"] as const;

export const PAGE_SIZE = 8;

export function formatPrice(amount: number) {
  return `${CURRENCY.symbol}${amount.toLocaleString(CURRENCY.locale, {
    minimumFractionDigits: CURRENCY.decimals,
    maximumFractionDigits: CURRENCY.decimals,
  })}`;
}

// Customer reviews on the home page. Paste REAL reviews only (e.g. copied from your Google Business profile).
// While `items` is empty the section shows a "Write a review" prompt instead of cards.
export const REVIEWS: {
  writeUrl: string; // e.g. your Google "Write a review" link. Empty = WhatsApp.
  items: { name: string; role?: string; rating: 1 | 2 | 3 | 4 | 5; text: string }[];
} = {
  writeUrl: "",
  items: [],
};

export const waLink = (text?: string) => `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
