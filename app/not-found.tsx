import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="text-[8rem] font-normal leading-none tracking-tight sm:text-[12rem]">404</p>
      <h1 className="h-section mt-4">This page left with the circus.</h1>
      <p className="mt-4 text-lg text-neutral-700">The link might be old, or someone tripped over a big shoe.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn">Go home</Link>
        <Link href="/shop" className="btn-outline">Shop</Link>
      </div>
    </div>
  );
}
