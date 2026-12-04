export default function Loading() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-[45px]" aria-busy="true" aria-label="Loading products">
      <div className="h-12 w-1/2 animate-pulse rounded-2xl bg-bone" />
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-[15px] lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="aspect-[3/4] animate-pulse rounded-card bg-card/60" />
        ))}
      </ul>
    </div>
  );
}
