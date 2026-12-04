import Image, { type StaticImageData } from "next/image";
import { waLink } from "@/lib/config";
import { cardView, db } from "@/lib/db";
import { ProductGrid } from "@/components/product-card";
import { Reviews } from "@/components/reviews";
import chihuahua from "@/public/images/brand/chihuahua.png";
import cat from "@/public/images/brand/cat.png";
import capybara from "@/public/images/brand/capybara.png";
import guineaPig from "@/public/images/brand/guinea-pig.png";

// Home page copy, all in one place.
const HERO = {
  title: ["Agaye meri", "jaib bharne"],
  emoji: "🤭",
  text: "The coolest sarcastic merch in town by the clownery family, Mazay kro jao!",
  cta: "Make your own tee",
  ctaHref: waLink("Hi Clownery! I want to make my own tee."),
};
const SECTIONS = { top: "Top selling sarcasm 🔥", fresh: "New year collection" };
// Category shown in both home sections. Set to null to show every category.
const HOME_CATEGORY: string | null = "tees";

// Desktop positions are % of the 1280×606 Figma hero frame. Later items sit on top.
const CHARACTERS: { src: StaticImageData; alt: string; pos: string }[] = [
  { src: capybara, alt: "Capybara in sunglasses sipping iced coffee", pos: "lg:left-[66.33%] lg:top-[46.7%] lg:w-[22.11%]" },
  { src: chihuahua, alt: "Unimpressed chihuahua in a navy cap", pos: "lg:left-0 lg:top-[59.57%] lg:w-[20.63%]" },
  { src: guineaPig, alt: "Punk guinea pig in sunglasses and a black tee", pos: "lg:left-[77.42%] lg:top-[50%] lg:w-[21.95%]" },
  { src: cat, alt: "Grumpy cat showing an empty wallet", pos: "lg:left-[12.89%] lg:top-[47.52%] lg:w-[19.92%]" },
];
// Order on phones, left to right.
const MOBILE_ORDER = ["order-1", "order-2", "order-4", "order-3"];

function Heading({ id, children }: { id: string; children: string }) {
  return <h2 id={id} className="h-section mb-8 text-ink sm:mb-12">{children}</h2>;
}

export default async function Home() {
  const cat = HOME_CATEGORY ? { category: HOME_CATEGORY } : {};
  const [featured, latest] = await Promise.all([
    db.product.findMany({ where: { featured: true, ...cat }, orderBy: { createdAt: "desc" }, take: 4 }),
    db.product.findMany({ where: cat, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  // Top sellers: featured first, topped up with newest. New collection: newest not already shown.
  const top = [...featured, ...latest.filter((p) => !featured.some((f) => f.id === p.id))].slice(0, 4);
  const fresh = latest.filter((p) => !top.some((t) => t.id === p.id)).slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-gradient-to-b from-white to-sky" aria-labelledby="hero-h">
        <div className="relative mx-auto max-w-[1280px] lg:aspect-[1280/606]">
          <div className="relative z-10 px-4 pt-12 text-center lg:absolute lg:inset-x-0 lg:top-[20.3%] lg:pt-0">
            <h1 id="hero-h" className="font-display text-[clamp(30px,5.31vw,68px)] font-extrabold uppercase leading-[0.88] tracking-[-0.02em] text-ink">
              {HERO.title[0]}
              <br />
              {HERO.title[1]} <span className="align-middle text-[0.62em]" aria-hidden>{HERO.emoji}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[384px] text-base leading-[1.5] text-black sm:mt-7 sm:text-lg">{HERO.text}</p>
            <a href={HERO.ctaHref} target="_blank" rel="noopener" className="btn mt-6 h-[51px] min-w-[223px] whitespace-nowrap px-6 text-lg">
              {HERO.cta}
            </a>
          </div>

          <div className="mt-8 flex h-[min(42vw,340px)] justify-center overflow-hidden lg:static lg:mt-0 lg:h-auto lg:overflow-visible">
            {CHARACTERS.map((c, i) => (
              <Image
                key={c.alt}
                src={c.src}
                alt={c.alt}
                priority
                sizes="(min-width: 1280px) 283px, (min-width: 1024px) 22vw, 30vw"
                className={`-mx-[3%] h-auto w-[30%] max-w-[240px] self-start lg:absolute lg:mx-0 lg:max-w-none ${MOBILE_ORDER[i]} ${c.pos}`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-[45px]">
        {/* Top selling */}
        <section className="pt-12 sm:pt-16" aria-labelledby="top-h" data-reveal>
          <Heading id="top-h">{SECTIONS.top}</Heading>
          <ProductGrid products={top.map(cardView)} />
        </section>

        <Reviews />

        {/* New collection */}
        {fresh.length > 0 && (
          <section aria-labelledby="fresh-h" data-reveal>
            <Heading id="fresh-h">{SECTIONS.fresh}</Heading>
            <ProductGrid products={fresh.map(cardView)} />
          </section>
        )}
      </div>
    </>
  );
}
