"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="bg-gradient-to-b from-white to-sky/50">
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-[45px] sm:py-28">
        <h1 className="font-display text-2xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-4xl">Well, that wasn&apos;t funny</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">Something went wrong on our side. Please try again.</p>
        <button onClick={reset} className="btn mt-8">Try again</button>
      </div>
    </section>
  );
}
