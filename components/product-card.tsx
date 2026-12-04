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

export const discount = (price: number, compareAt: number | null) => (compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0);

export function ProductCard({ p, priority = false }: { p: CardProduct; priority?: boolean }) {
  const [a, b] = p.images;
  const off = discount(p.price, p.compareAtPrice);
  const img = "h-full w-full object-contain transition-[opacity,transform] duration-500 ease-(--ease-soft) group-hover:scale-[1.05]";
  return (
    <Link
      href={`/product/${p.slug}`}
      className="group flex h-full flex-col rounded-card bg-card px-4 pb-5 pt-4 text-navy transition-[transform,box-shadow] duration-300 ease-(--ease-soft) hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_rgba(64,87,147,0.45)] sm:px-[25px] sm:pt-[21px]"
    >
      {/* Soft light behind the product so it lifts off the card. */}
      <div className="relative aspect-square rounded-2xl bg-[radial-gradient(closest-side,rgba(255,255,255,0.85),rgba(255,255,255,0))]">
        <img src={a} alt={p.name} loading={priority ? "eager" : "lazy"} decoding="async" className={`${img} ${b ? "group-hover:opacity-0" : ""}`} />
        {b && <img src={b} alt="" loading="lazy" decoding="async" className={`absolute inset-0 opacity-0 group-hover:opacity-100 ${img}`} />}
        {off > 0 && (
          <span className="absolute left-0 top-0 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-[0.02em] text-sale shadow-sm backdrop-blur">
            −{off}%
          </span>
        )}
      </div>
      <h3 className="mt-4 font-card text-[15px] font-medium leading-[1.15] sm:text-xl">{p.name}</h3>
      <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-3 sm:pt-[18px]">
        <Price price={p.price} compareAtPrice={p.compareAtPrice} className="font-card text-lg font-black leading-[0.9] sm:text-[28px] [&_s]:ml-1.5 [&_s]:align-middle [&_s]:text-xs [&_s]:font-semibold sm:[&_s]:text-sm" />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Swatches colors={p.colors} />
        <span className="translate-x-1 text-xs font-semibold text-brand-dark opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden>
          View →
        </span>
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
