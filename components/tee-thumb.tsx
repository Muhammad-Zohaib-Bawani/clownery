import { CUSTOM_TEE, TEES } from "@/lib/print";

/** Small custom tee picture in the picked colour (cart, checkout and order lines). */
export function TeeThumb({ color, className = "" }: { color?: string; className?: string }) {
  const url = `url(${CUSTOM_TEE.image})`;
  const hex = TEES.find((t) => t.name === color)?.hex ?? TEES[0].hex;
  return (
    <span aria-hidden className={`block rounded-2xl bg-card p-1 ${className}`}>
      <span className="block h-full w-full" style={{ background: `${url} center / contain no-repeat ${hex}`, backgroundBlendMode: "multiply", mask: `${url} center / contain no-repeat` }} />
    </span>
  );
}
