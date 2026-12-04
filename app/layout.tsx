import type { Metadata, Viewport } from "next";
// Self-hosted fonts (no network at build or runtime): Inter for UI, Anton for the wordmark only.
import "@fontsource-variable/inter/wght.css";
import "@fontsource/anton/latin-400.css";
import "./globals.css";
import { SITE } from "@/lib/config";
import { CartProvider } from "@/components/cart";
import { Footer } from "@/components/chrome";
import { AnnouncementBar, Header } from "@/components/header";
import { RevealObserver } from "@/components/reveal";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Pakistani Streetwear. Hoodies, Sweaters, Outerwear & Denim`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_PK" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#111111" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <a href="#main" className="sr-only z-[60] rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        <CartProvider>
          <AnnouncementBar />
          {/* Main content container: rounded panel on the dark page background. */}
          <div className="relative rounded-card bg-paper [overflow:clip]">
            <Header />
            <main id="main" className="min-h-[60vh] pb-16 sm:pb-24">
              {children}
            </main>
          </div>
          <Footer />
        </CartProvider>
        <RevealObserver />
      </body>
    </html>
  );
}
