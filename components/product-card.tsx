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
  return (
    <Link href={`/product/${p.slug}`} className="group block rounded-card">
      <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-bone">
        <img
          src={a}
          alt={p.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-400 ease-(--ease-soft) group-hover:scale-[1.04]"
        />
        {b && (
          <img
            src={b}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-[opacity,transform] duration-400 ease-(--ease-soft) group-hover:scale-[1.04] group-hover:opacity-100"
          />
        )}
        {p.compareAtPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-sale">Sale</span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3 text-[13px] sm:text-sm">
        <h3 className="tracking-[-0.011em] group-hover:underline group-hover:underline-offset-4">{p.name}</h3>
        <Price price={p.price} compareAtPrice={p.compareAtPrice} className="shrink-0 text-right" />
      </div>
      <div className="mt-2">
        <Swatches colors={p.colors} />
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}><ProductCard p={p} /></li>
      ))}
    </ul>
  );
}
