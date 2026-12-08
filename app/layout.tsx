import type { Metadata, Viewport } from "next";
// Self-hosted fonts (no network at build or runtime): Montserrat UI, Urbanist product cards, Unbounded headlines.
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/urbanist/wght.css";
import "@fontsource-variable/unbounded/wght.css";
import "./globals.css";
import { SITE } from "@/lib/config";
import { navCollections } from "@/lib/db";
import { CartProvider } from "@/components/cart";
import { Footer } from "@/components/chrome";
import { Header } from "@/components/header";
import NextTopLoader from "nextjs-toploader";
import { RevealObserver } from "@/components/reveal";
import { StoreOnly } from "@/components/store-only";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Sarcastic Merch & Streetwear from Pakistan`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_PK" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#6c94f9" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const collections = await navCollections();
  return (
    <html lang="en">
      <body className="min-h-screen">
        {/* Bar shows the moment a link is clicked, before the server answers. */}
        <NextTopLoader color="#405793" height={3} showSpinner={false} />
        <a href="#main" className="sr-only z-[60] rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        <CartProvider>
          <StoreOnly><Header collections={collections} /></StoreOnly>
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <StoreOnly><Footer collections={collections} /></StoreOnly>
        </CartProvider>
        <RevealObserver />
      </body>
    </html>
  );
}
