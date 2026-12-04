// Adds seed products that are missing (by slug) and seeds articles when that table is empty.
// Admin edits survive restarts. A product deleted in admin returns on restart unless removed here too.
// Reset everything: delete prisma/dev.db and run `npm run dev` again.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const img = (slug) => [1, 2, 3].map((n) => `/images/products/${slug}-${n}.svg`).join("\n");
// Tees use the real product photos from the Figma design.
const TEE_IMAGES = { "honk-tee": ["white", "black"], "big-top-tee": ["black", "white"], "juggler-tee": ["white", "black"] };
// Slogan tees: mockups built from the real tee photos (front in colour 1, hover in colour 2).
const SLOGAN_TEES = new Set(["agaye-meri-jaib-bharne-tee", "mazay-kro-jao-tee", "main-tou-chill-hun-tee", "sab-moh-maya-hai-tee", "chai-pila-do-tee", "bas-kar-de-pagle-tee", "load-shedding-survivor-tee", "kal-se-pakka-tee"]);
const imagesFor = (slug) =>
  SLOGAN_TEES.has(slug)
    ? [1, 2].map((n) => `/images/products/${slug}-${n}.webp`).join("\n")
    : TEE_IMAGES[slug]
      ? TEE_IMAGES[slug].map((c) => `/images/brand/${c}-tee.png`).join("\n")
      : img(slug);
const APPAREL = "S,M,L,XL";

// Swatch palette (product colours, not UI colours).
const C = { black: "Black:#151515", bone: "Bone:#e9e4da", grey: "Heather Grey:#9a9a9a", charcoal: "Charcoal:#3a3a3a", olive: "Olive:#5b5e43", brown: "Mocha:#5a4636", navy: "Navy:#1f2738", indigo: "Indigo:#2c3a55", washed: "Washed Black:#3d3d3d", ecru: "Ecru:#d9d0bf" };
const sw = (...c) => c.join(",");

// [slug, name, category, price (PKR), featured, sizes, description, details, colors, compareAtPrice]
const products = [
  ["honk-tee", "Honk Tee", "tees", 2490, true, APPAREL, "Our signature heavyweight tee with a tiny embroidered horn at the chest. Quietly loud.", "240 GSM combed cotton\nBoxy, slightly dropped shoulder\nEmbroidered chest motif\nPre-shrunk, made in Pakistan", sw(C.black, C.bone)],
  ["big-top-tee", "Big Top Tee", "tees", 2790, false, APPAREL, "A bold striped tent graphic across the back. Front stays clean for the serious meetings.", "240 GSM combed cotton\nScreen-printed back graphic\nRegular fit\nPre-shrunk", sw(C.bone, C.black)],
  ["juggler-tee", "Juggler Tee", "tees", 2590, false, APPAREL, "Three balls, two hands, one tee. For people who keep a lot in the air.", "220 GSM cotton\nWater-based front print\nRegular fit\nPre-shrunk", sw(C.grey, C.black)],
  ["nose-hoodie", "Nose Hoodie", "hoodies", 6490, true, APPAREL, "A heavyweight hoodie with a single round appliqué where your heart should be. Very serious. Very soft.", "400 GSM brushed fleece\nDouble-layer hood\nKangaroo pocket\nRibbed cuffs and hem", sw(C.black, C.grey, C.bone)],
  ["ringmaster-hoodie", "Ringmaster Hoodie", "hoodies", 6990, true, APPAREL, "Oversized, boxy and built for running the whole show from the couch.", "420 GSM brushed fleece\nOversized fit, size down for regular\nTonal embroidery\nRibbed cuffs and hem", sw(C.charcoal, C.olive)],
  ["pie-fight-zip-hoodie", "Pie Fight Zip Hoodie", "hoodies", 7490, false, APPAREL, "Full-zip hoodie with a splat print on the back. Wipe-clean attitude not included.", "380 GSM fleece\nMetal two-way zip\nSplit kangaroo pocket\nScreen-printed back", sw(C.black, C.brown), 8990],
  ["squeaky-cap", "Squeaky Cap", "accessories", 1990, true, "One Size", "Six-panel cotton cap. Does not squeak. We checked.", "100% cotton twill\nAdjustable strap\nEmbroidered front logo", sw(C.black, C.bone)],
  ["balloon-tote", "Balloon Tote", "accessories", 1790, false, "One Size", "A heavy canvas tote with a balloon-animal print. Holds groceries, laptops and grudges.", "12 oz cotton canvas\nInternal pocket\n38 x 42 cm", sw(C.ecru)],
  ["polka-socks-3-pack", "Polka Socks (3 Pack)", "accessories", 1490, false, "S/M,L/XL", "Three pairs of polka dot socks in black, white and grey. Mix them up. We won't tell.", "Combed cotton blend\nReinforced heel and toe\nS/M fits UK 4-7, L/XL fits UK 8-12", sw(C.black, C.bone, C.grey)],
  ["big-top-mug", "Big Top Mug", "home", 1290, false, "One Size", "A 350 ml stoneware mug for your morning circus.", "Glazed stoneware\n350 ml\nDishwasher and microwave safe", sw(C.bone)],
  ["juggling-ball-candle", "Juggling Ball Candle", "home", 2190, false, "One Size", "A round soy candle that smells like fresh cotton and a little bit of mischief. Please do not juggle it.", "Soy wax blend\nApprox. 35 hour burn\nCotton wick", sw(C.bone)],
  ["tent-stripe-throw", "Tent Stripe Throw", "home", 5990, false, "One Size", "A woven throw in big-top stripes. For naps between acts.", "Woven cotton\n130 x 170 cm\nTasselled edge\nMachine wash cold", sw(C.black)],
  ["safety-pin-crewneck", "Safety Pin Crewneck", "sweaters", 5490, true, APPAREL, "A chunky cotton-blend crewneck with a single oversized safety pin stitched at the hem. Holds the look together.", "Cotton-acrylic blend, 5 GG knit\nRelaxed fit\nRibbed collar, cuffs and hem", sw(C.ecru, C.charcoal, C.navy)],
  ["understudy-cardigan", "Understudy Cardigan", "sweaters", 6290, false, APPAREL, "A boxy button-up cardigan with horn-effect buttons. Ready to step in at a moment's notice.", "Brushed knit, soft hand feel\nBoxy fit\nFive horn-effect buttons\nPatch pockets", sw(C.brown, C.black), 7890],
  ["tightrope-quarter-zip", "Tightrope Quarter Zip", "sweaters", 5990, false, APPAREL, "A waffle-knit quarter zip that balances smart and lazy perfectly.", "Waffle knit cotton\nMetal quarter zip\nRegular fit", sw(C.grey, C.olive)],
  ["big-shoe-puffer", "Big Shoe Puffer", "outerwear", 12990, true, APPAREL, "A cropped matte puffer with a high funnel neck. Warm enough for Murree, light enough for Gulberg.", "Matte nylon shell\nRecycled polyester fill\nTwo-way zip\nHidden inner pocket", sw(C.black, C.olive)],
  ["trapeze-bomber", "Trapeze Bomber", "outerwear", 9990, false, APPAREL, "A suede-effect bomber with ribbed trims and a relaxed drop shoulder.", "Suede-effect polyester shell\nQuilted lining\nRibbed collar, cuffs and hem", sw(C.brown, C.black), 12490],
  ["ringside-coach-jacket", "Ringside Coach Jacket", "outerwear", 8490, false, APPAREL, "A lightweight snap-front coach jacket with a tonal back print.", "Water-resistant nylon\nSnap front\nDrawcord hem\nMesh lining", sw(C.navy, C.black)],
  ["big-top-baggy-jeans", "Big Top Baggy Jeans", "jeans", 5990, true, "28,30,32,34,36", "Rigid denim with a generous baggy leg and a slightly dropped rise.", "14 oz rigid cotton denim\nBaggy fit\nFive pockets\nMade in Pakistan", sw(C.indigo, C.washed)],
  ["juggler-straight-jeans", "Juggler Straight Jeans", "jeans", 5490, false, "28,30,32,34,36", "A straight leg in washed black. Goes with everything you own, including the loud stuff.", "13 oz cotton denim\nStraight fit\nGarment washed", sw(C.washed, C.indigo)],
  ["carpenter-clown-jeans", "Carpenter Clown Jeans", "jeans", 6490, false, "28,30,32,34,36", "Loose carpenter jeans with a hammer loop and utility pocket. For fixing things or pretending to.", "14 oz cotton denim\nLoose carpenter fit\nHammer loop, utility pocket", sw(C.ecru, C.indigo), 7990],
  ["clown-college-sweatshirt", "Clown College Sweatshirt", "hoodies", 5490, false, APPAREL, "A loopback crewneck sweatshirt with a varsity-style chest print from a school that definitely exists.", "380 GSM loopback cotton\nRelaxed fit\nRibbed collar, cuffs and hem", sw(C.grey, C.navy)],
  ["half-zip-heckler", "Half-Zip Heckler", "hoodies", 6290, false, APPAREL, "A heavyweight half-zip sweatshirt with a stand collar. Loud opinions, quiet colours.", "400 GSM brushed fleece\nMetal half zip\nStand collar\nBoxy fit", sw(C.black, C.ecru), 7490],
  ["mime-mock-neck", "Mime Mock Neck", "sweaters", 5790, false, APPAREL, "A fine-gauge mock neck that says nothing and still makes the point.", "Fine-gauge cotton-viscose knit\nSlim fit\nRibbed mock neck", sw(C.black, C.charcoal)],
  ["encore-cable-cardigan", "Encore Cable Cardigan", "sweaters", 6990, false, APPAREL, "A chunky cable cardigan made for repeat performances.", "Cotton-wool blend cable knit\nRelaxed fit\nTortoiseshell-effect buttons", sw(C.ecru, C.olive)],
  ["sad-clown-denim-jacket", "Sad Clown Denim Jacket", "outerwear", 8990, false, APPAREL, "A boxy rigid denim jacket with a tiny embroidered frown on the back yoke.", "14 oz rigid cotton denim\nBoxy fit\nTonal embroidery\nMetal buttons", sw(C.indigo, C.washed)],
  ["ringleader-overshirt", "Ringleader Overshirt", "outerwear", 7490, false, APPAREL, "A heavy twill overshirt with two chest pockets. Wear it open, wear it buttoned, wear it to lead.", "Heavy cotton twill\nTwo flap chest pockets\nRelaxed fit", sw(C.olive, C.brown)],
  ["stilt-wide-leg-jeans", "Stilt Wide Leg Jeans", "jeans", 6290, false, "28,30,32,34,36", "High-rise wide leg jeans that make everyone look a little taller.", "13 oz cotton denim\nWide leg, high rise\nLong inseam, hem to fit", sw(C.ecru, C.washed)],
  ["unicycle-slim-jeans", "Unicycle Slim Jeans", "jeans", 4990, false, "28,30,32,34,36", "A slim taper with a touch of stretch for balancing acts.", "12 oz stretch denim\nSlim taper fit\nFive pockets", sw(C.indigo, C.black), 5990],
  ["agaye-meri-jaib-bharne-tee", "Agaye Meri Jaib Bharne Tee", "tees", 1599, true, APPAREL, "For everyone who has opened their wallet and found only receipts. Says it louder than you can.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Black:#151515,White:#f4f4f4"],
  ["mazay-kro-jao-tee", "Mazay Kro Jao Tee", "tees", 1599, true, APPAREL, "The official uniform of not taking things too seriously. Wear it, then go have fun.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "White:#f4f4f4,Sky:#9fb8f5"],
  ["main-tou-chill-hun-tee", "Main Tou Chill Hun Tee", "tees", 1799, true, APPAREL, "For the calmest person in the group chat. Even when nothing is fine.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Sky:#9fb8f5,Black:#151515"],
  ["sab-moh-maya-hai-tee", "Sab Moh Maya Hai Tee", "tees", 1799, true, APPAREL, "Deadlines, exams, petrol prices. All of it, moh maya.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Olive:#5b6148,Black:#151515"],
  ["chai-pila-do-tee", "Chai Pila Do Tee", "tees", 1599, false, APPAREL, "A polite, permanent request printed on your chest. Works best around 4pm.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Sand:#d9c7a7,White:#f4f4f4"],
  ["bas-kar-de-pagle-tee", "Bas Kar De Pagle Tee", "tees", 1699, false, APPAREL, "For when someone is doing too much. Point at your chest, say nothing.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Black:#151515,White:#f4f4f4"],
  ["load-shedding-survivor-tee", "Load Shedding Survivor Tee", "tees", 1899, false, APPAREL, "You made it through another summer. You deserve a tee for it.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "White:#f4f4f4,Sand:#d9c7a7"],
  ["kal-se-pakka-tee", "Kal Se Pakka Tee", "tees", 1599, false, APPAREL, "Gym, diet, early nights. Starting tomorrow. Definitely.", "220 GSM combed cotton\nOversized drop-shoulder fit\nScreen-printed chest slogan\nPre-shrunk, made in Pakistan", "Maroon:#6b1f2a,Black:#151515"],
];

const articles = [
  {
    slug: "how-to-style-a-graphic-tee",
    title: "Five Ways to Style a Graphic Tee Without Looking Like a Clown",
    excerpt: "Ironic, coming from us. Here is how to wear a loud tee and still look like you meant it.",
    metaTitle: "How to Style a Graphic Tee: 5 Easy Outfits | Clownery Journal",
    metaDescription: "Five simple ways to style a graphic tee for work, weekends and nights out. Practical outfit tips from the Clownery Journal.",
    author: "The Clownery Team",
    body: `A good graphic tee does the talking, so the rest of your outfit should mostly listen.

## 1. Tuck it into tailored trousers
A half tuck into pleated trousers turns a weekend tee into something you could wear to a design review. Keep the trousers plain and let the print breathe.

## 2. Layer under an open overshirt
A heavy overshirt in grey or black frames the graphic and adds shape. Roll the sleeves once.

## 3. Go tonal
Black tee, black jeans, black shoes. The print becomes the only detail, which is exactly the point.

## 4. Size up for a boxy fit
Our tees are cut boxy already. Go one size up if you want the full oversized look, and keep the trousers slimmer for balance.

## 5. Wear it under a blazer
It sounds wrong. It works. A structured blazer over a soft tee is the easiest way to look relaxed and expensive at the same time.`,
  },
  {
    slug: "caring-for-your-clownery",
    title: "Product Care: Keep Your Clownery Looking Sharp",
    excerpt: "Wash cold, dry flat, and never trust a tumble dryer. Our care guide for tees, hoodies and home goods.",
    metaTitle: "How to Wash and Care for Cotton Tees and Hoodies | Clownery",
    metaDescription: "Simple care instructions for heavyweight cotton tees, fleece hoodies, mugs and candles so your Clownery pieces last for years.",
    author: "The Clownery Team",
    body: `Heavyweight cotton is tough, but a little care keeps prints crisp and fits true.

## Tees and hoodies
Turn garments inside out and wash cold with similar colours. Skip the bleach. Dry flat or hang dry in the shade. If you must tumble dry, use the lowest heat setting.

## Prints and embroidery
Never iron directly on a print. Iron inside out on low heat, or use a pressing cloth.

## Mugs
Our stoneware is dishwasher safe, but hand washing keeps the glaze glossy for longer.

## Candles
Trim the wick to 5 mm before every burn and let the first burn reach the edges of the jar. Never leave a candle unattended, no matter how funny it is.`,
  },
  {
    slug: "behind-the-brand",
    title: "Behind the Brand: Why We Called It Clownery",
    excerpt: "Serious clothes for people who refuse to take themselves too seriously.",
    metaTitle: "Behind the Brand: The Story of Clownery",
    metaDescription: "Why we started Clownery, how we make our clothes, and why we think premium basics should still have a sense of humour.",
    author: "The Founders",
    body: `Clownery started with a simple complaint: why does good clothing always have to be so serious?

## Premium, but playful
We wanted heavyweight cotton, careful stitching and fits that last, without the solemn branding. So we kept the palette strict, black, white and grey, and put the jokes in the details.

## Made close to home
Our tees and hoodies are cut and sewn in Pakistan by small workshops we visit in person. Fewer middlemen means better quality and fairer prices.

## Cash on Delivery, always
We know trust is earned. That is why every order ships Cash on Delivery and every size can be exchanged. Pay when it arrives, and only if you love it.`,
  },
  {
    slug: "gift-guide-for-the-class-clown",
    title: "The Gift Guide for the Class Clown in Your Life",
    excerpt: "Gifts for the friend who always has a joke ready, sorted by budget.",
    metaTitle: "Gift Guide: Funny, Premium Gift Ideas by Budget | Clownery",
    metaDescription: "Gift ideas for every budget, from mugs and socks to heavyweight hoodies. Find the perfect present for the funniest person you know.",
    author: "The Clownery Team",
    body: `Everyone knows one. Here is what to get them.

## Under Rs 2,000
The Big Top Mug, the Polka Socks three pack, or the Squeaky Cap. Small, useful and a little bit silly.

## Under Rs 3,000
The Honk Tee is our bestseller for a reason. Pair it with the Juggling Ball Candle for a gift that feels considered.

## Go big
The Ringmaster Hoodie or the Tent Stripe Throw. For the person who deserves something heavy, soft and ridiculous.

## Not sure about sizes?
Every order includes easy exchanges, so the gift can always be swapped for the right fit.`,
  },
];

async function main() {
  const now = Date.now();
  // Insert products that don't exist yet (by slug). Existing rows keep admin edits; only empty colours get filled.
  let added = 0;
  for (const [i, [slug, name, category, price, featured, sizes, description, details, colors = "", compareAtPrice = null]] of products.entries()) {
    const existing = await db.product.findUnique({ where: { slug } });
    if (!existing) {
      await db.product.create({
        data: { slug, name, category, price, compareAtPrice, featured, sizes, description, details, colors, images: imagesFor(slug), createdAt: new Date(now - (products.length - i) * 3600000) },
      });
      added++;
    } else if (!existing.colors && colors) {
      await db.product.update({ where: { slug }, data: { colors } });
    }
  }
  if (added) console.log(`Seeded ${added} products`);
  if ((await db.article.count()) === 0) {
    for (const [i, a] of articles.entries()) {
      await db.article.create({ data: { ...a, coverImage: `/images/journal/${a.slug}.svg`, publishedAt: new Date(now - i * 7 * 86400000) } });
    }
    console.log(`Seeded ${articles.length} articles`);
  }
}

main().finally(() => db.$disconnect());
