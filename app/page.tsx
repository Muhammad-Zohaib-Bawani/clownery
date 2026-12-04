import Link from "next/link";
import { CATEGORIES, FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/config";
import { cardView, db } from "@/lib/db";
import { NewArrivals } from "@/components/new-arrivals";
import { ArrowRight } from "@/components/icons";

// Edit home page copy and which categories appear where, all in one place.
const HERO = { eyebrow: "Fall / Winter ’26", title: "Dressed for the cold. Built for the circus.", image: "/images/hero.svg", cta: "Shop Now", href: "/shop" };
const CATEGORY_CARDS = ["hoodies", "sweaters", "outerwear"];
const BANNERS = [
  { slug: "sweaters", title: "Sweaters", text: "Chunky knits and boxy cardigans for long winter nights in Lahore. Soft enough to sleep in, sharp enough to go out in.", image: "/images/banners/sweaters.svg" },
  { slug: "outerwear", title: "Outerwear", text: "Puffers, bombers and coach jackets with clean lines and heavy shells. The FW-26 outer layer.", image: "/images/banners/outerwear.svg" },
];
const ARRIVAL_TABS = ["hoodies", "sweaters", "outerwear", "jeans"];

const catName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;

export default async function Home() {
  const [arrivals, articles] = await Promise.all([
    Promise.all(ARRIVAL_TABS.map((slug) => db.product.findMany({ where: { category: slug }, orderBy: { createdAt: "desc" }, take: 10 }))),
    db.article.findMany({ orderBy: { publishedAt: "desc" }, take: 3, select: { slug: true, title: true } }),
  ]);
  const tabs = ARRIVAL_TABS.map((slug, i) => ({ slug, name: catName(slug), products: arrivals[i].map(cardView) }));

  return (
    <>
      {/* 3. Full-screen hero, slides under the transparent header */}
      <section className="on-dark relative -mt-(--header-h) flex h-[100svh] min-h-[560px] max-h-[1100px] items-end overflow-hidden bg-neutral-700 text-white">
        <img src={HERO.image} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/30" aria-hidden />
        <div className="container-x relative pb-16 text-center sm:pb-24">
          <p className="text-sm font-medium tracking-[0.02em]">{HERO.eyebrow}</p>
          <h1 className="mx-auto mt-3 max-w-4xl text-[42px] leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:text-[96px]">{HERO.title}</h1>
          <Link href={HERO.href} className="btn-light mt-8">{HERO.cta}</Link>
        </div>
      </section>

      {/* 4. Shop by category */}
      <section className="container-x pt-16 sm:pt-24" aria-labelledby="cat-h" data-reveal>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="cat-h" className="h-section">Shop By Category</h2>
          <Link href="/shop" className="hidden text-sm underline underline-offset-4 sm:block">All categories</Link>
        </div>
        <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:px-0">
          {CATEGORY_CARDS.map((slug) => (
            <li key={slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <Link href={`/shop?category=${slug}`} className="group on-dark relative block aspect-[2/3] overflow-hidden rounded-card bg-bone text-white">
                <img src={`/images/categories/${slug}.svg`} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-400 ease-(--ease-soft) group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5 sm:p-6">
                  <h3 className="text-2xl tracking-[-0.035em] sm:text-3xl">{catName(slug)}</h3>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Full-width category banners */}
      <div className="container-x mt-16 space-y-3 sm:mt-24 sm:space-y-6">
        {BANNERS.map((b) => (
          <section key={b.slug} data-reveal aria-labelledby={`banner-${b.slug}`}>
            <Link href={`/shop?category=${b.slug}`} className="group on-dark relative flex min-h-[520px] items-end overflow-hidden rounded-card bg-neutral-700 text-white sm:min-h-[640px]">
              <img src={b.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-400 ease-(--ease-soft) group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" aria-hidden />
              <div className="relative w-full p-6 sm:p-10 lg:p-14">
                <h2 id={`banner-${b.slug}`} className="text-[22vw] leading-[0.8] tracking-[-0.06em] sm:text-[16vw] lg:text-[200px]">{b.title}</h2>
                <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <p className="max-w-md text-[15px] text-white/85">{b.text}</p>
                  <span className="btn-light shrink-0">Shop {b.title.toLowerCase()} <ArrowRight className="h-4 w-4" /></span>
                </div>
              </div>
            </Link>
          </section>
        ))}
      </div>

      {/* 6-7. New arrivals carousel */}
      <section className="container-x pt-16 sm:pt-24" aria-labelledby="new-h" data-reveal>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="new-h" className="h-section">New Arrivals</h2>
          <Link href="/shop" className="btn-outline hidden sm:inline-flex">View All <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <NewArrivals tabs={tabs} />
      </section>

      {/* 8. Editorial text blocks */}
      <section className="container-x pt-16 sm:pt-24" data-reveal>
        <div className="grid gap-10 rounded-card bg-bone p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-16">
          <h2 className="text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-6xl">Heavy fabrics. Clean lines. A little bit of nonsense.</h2>
          <div className="flex flex-col justify-between gap-8">
            <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
              Every Clownery piece is cut and sewn in Pakistan from heavyweight cotton, brushed fleece and rigid denim.
              We keep the palette quiet so the fits can talk, and hide the jokes where only you will find them.
            </p>
            <Link href="/shop" className="btn-outline self-start">View All <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>

        <ul className="mt-3 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-6">
          {[
            ["Cash on Delivery", "Pay in cash when your order arrives. Nationwide."],
            ["Easy exchange", "Wrong size? Swap it within 7 days, no drama."],
            ["Fast shipping", `2–5 working days. Free over ${formatPrice(FREE_SHIPPING_THRESHOLD).replace(".00", "")}.`],
          ].map(([t, d]) => (
            <li key={t} className="rounded-card border border-line p-6">
              <h3 className="text-lg tracking-[-0.02em]">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ul>

        {articles.length > 0 && (
          <div className="mt-16 grid gap-8 border-t border-line pt-10 sm:mt-24 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="text-3xl tracking-[-0.035em] sm:text-4xl">From the Journal</h2>
              <p className="mt-3 text-muted">Styling notes, care guides and stories from the studio.</p>
              <Link href="/journal" className="btn-outline mt-6">View All <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/journal/${a.slug}`} className="group flex items-center justify-between gap-6 py-5">
                    <span className="text-lg tracking-[-0.02em] group-hover:underline group-hover:underline-offset-4 sm:text-xl">{a.title}</span>
                    <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
