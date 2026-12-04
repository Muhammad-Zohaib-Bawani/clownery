import Link from "next/link";
import { formatPrice } from "@/lib/config";
import type { CardProduct } from "@/lib/db";

export function Price({ price, compareAtPrice, className = "" }: { price: number; compareAtPrice: number | null; className?: string }) {
  if (!compareAtPrice) return <p className={className}>{formatPrice(price)}</p>;
  return (
    <p className={className}>
      <span className="text-sale"><span className="sr-only">Sale price </span>{formatPrice(price)}</span>{" "}
      <s className="text-muted"><span className="sr-only">Original price </span>{formatPrice(compareAtPrice)}</s>
    </p>
  );
}

export function Swatches({ colors }: { colors: CardProduct["colors"] }) {
  if (!colors.length) return null;
  return (
    <ul className="flex gap-1.5" aria-label={`Colours: ${colors.map((c) => c.name).join(", ")}`}>
      {colors.map((c) => (
        <li key={c.name} title={c.name} className="h-3 w-3 rounded-full ring-1 ring-black/15 ring-offset-1" style={{ backgroundColor: c.hex }} />
      ))}
    </ul>
  );
}

export function ProductCard({ p, priority = false }: { p: CardProduct; priority?: boolean }) {
  const [a, b] = p.images;
  const img = "h-full w-full object-contain transition-[opacity,transform] duration-300 ease-(--ease-soft) group-hover:scale-[1.04]";
  return (
    <Link href={`/product/${p.slug}`} className="group flex h-full flex-col rounded-card bg-card px-4 pb-5 pt-4 text-navy transition-shadow duration-300 hover:shadow-[0_12px_32px_rgba(64,87,147,0.25)] sm:px-[25px] sm:pt-[21px]">
      <div className="relative aspect-square">
        <img src={a} alt={p.name} loading={priority ? "eager" : "lazy"} decoding="async" className={`${img} ${b ? "group-hover:opacity-0" : ""}`} />
        {b && <img src={b} alt="" loading="lazy" decoding="async" className={`absolute inset-0 opacity-0 group-hover:opacity-100 ${img}`} />}
        {p.compareAtPrice && <span className="absolute left-0 top-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-sale">Sale</span>}
      </div>
      <h3 className="mt-4 font-card text-base font-medium leading-[1.13] sm:text-xl">{p.name}</h3>
      <Price price={p.price} compareAtPrice={p.compareAtPrice} className="mt-auto pt-3 font-card text-lg font-black leading-[0.9] sm:pt-[18px] sm:text-[28px] [&_s]:block [&_s]:pt-1 [&_s]:text-sm [&_s]:font-medium" />
      <div className="mt-3">
        <Swatches colors={p.colors} />
      </div>
    </Link>
  );
}

export function ProductGrid({ products, priority = false }: { products: CardProduct[]; priority?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-[15px] lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}><ProductCard p={p} priority={priority} /></li>
      ))}
    </ul>
  );
}
