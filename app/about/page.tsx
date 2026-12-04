import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = {
  title: "About",
  description: "Clownery makes premium black and white clothing and home goods with a sense of humour. Here is our story.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <StaticPage title="About us" intro="We make serious clothes for unserious people.">
      <p>
        Clownery started with a simple question: why does good clothing have to be so solemn? We wanted heavyweight cotton,
        careful stitching and fits that last, with a little wink in the details.
      </p>
      <h2>Black and white, forever</h2>
      <p>No seasonal colour panic. Everything we make is black, white or grey, so every piece works with every other piece.</p>
      <h2>Made close to home</h2>
      <p>Our garments are cut and sewn in Pakistan by small workshops we know by name. We visit them. We drink their tea.</p>
      <h2>Trust first</h2>
      <p>
        Every order ships Cash on Delivery, and every size can be exchanged. Pay when it arrives, and only if you love it.{" "}
        <Link href="/shop" className="font-medium underline">Shop the collection</Link>.
      </p>
    </StaticPage>
  );
}
