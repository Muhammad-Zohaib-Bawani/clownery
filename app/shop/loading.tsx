export default function Loading() {
  return (
    <div className="container-x py-16" aria-busy="true" aria-label="Loading products">
      <div className="h-16 w-2/3 animate-pulse bg-neutral-200" />
      <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="aspect-[4/5] animate-pulse border-[3px] border-neutral-200 bg-neutral-100" />
        ))}
      </ul>
    </div>
  );
}
