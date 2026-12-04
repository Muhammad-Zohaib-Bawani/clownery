"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="h-section">Well, that wasn&apos;t funny.</h1>
      <p className="mt-4 text-lg text-neutral-700">Something went wrong on our side. Please try again.</p>
      <button onClick={reset} className="btn mt-8">Try again</button>
    </div>
  );
}
