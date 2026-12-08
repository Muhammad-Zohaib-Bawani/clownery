import Image from "next/image";
import Link from "next/link";
import cat from "@/public/images/brand/cat.png";

export default function NotFound() {
  return (
    <section className="bg-gradient-to-b from-white to-sky">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center px-4 pt-12 text-center sm:px-[45px] sm:pt-16">
        <p className="font-display text-[96px] font-extrabold leading-none tracking-[-0.04em] text-brand-dark sm:text-[160px]">404</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-4xl">This page left with the circus</h1>
        <p className="mt-4 max-w-md text-muted">The link might be old, or someone tripped over a big shoe.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn">Go home</Link>
          <Link href="/shop" className="btn-outline">Shop</Link>
        </div>
        <Image src={cat} alt="" sizes="260px" className="mt-8 h-auto w-[200px] sm:w-[260px]" />
      </div>
    </section>
  );
}
