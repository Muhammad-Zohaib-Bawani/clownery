"use client";

import { useState } from "react";
import { QtyStepper, useCart } from "./cart";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="border-[3px] border-black bg-neutral-100">
        <img src={images[i]} alt={`${name}, image ${i + 1} of ${images.length}`} className="aspect-square w-full object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label="Product images">
          {images.map((src, n) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setI(n)}
                aria-label={`Show image ${n + 1}`}
                aria-current={n === i}
                className={`block w-full border-[3px] ${n === i ? "border-black" : "border-neutral-300 hover:border-black"}`}
              >
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function BuyBox({ product }: { product: { id: string; slug: string; name: string; price: number; image: string; sizes: string[] } }) {
  const { add } = useCart();
  const single = product.sizes.length === 1;
  const [size, setSize] = useState(single ? product.sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!size) return setError("Please pick a size first.");
        setError("");
        add({ productId: product.id, slug: product.slug, name: product.name, image: product.image, price: product.price, size, quantity: qty });
      }}
    >
      <fieldset>
        <legend className="label">Size{size && `: ${size}`}</legend>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <label key={s} className="cursor-pointer">
              <input
                type="radio"
                name="size"
                value={s}
                checked={size === s}
                onChange={() => { setSize(s); setError(""); }}
                className="peer sr-only"
                aria-describedby={error ? "size-error" : undefined}
              />
              <span className="inline-block min-w-14 border-[3px] border-black px-4 py-2 text-center font-normal peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black hover:bg-neutral-100 peer-checked:hover:bg-black">
                {s}
              </span>
            </label>
          ))}
        </div>
        {error && <p id="size-error" className="error" role="alert">{error}</p>}
      </fieldset>
      <div>
        <p className="label" id="qty-label">Quantity</p>
        <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(10, n)))} label="Quantity" />
      </div>
      <button className="btn w-full py-4 text-base">Add to cart</button>
    </form>
  );
}
