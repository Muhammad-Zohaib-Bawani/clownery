export function StaticPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-4xl py-10 sm:py-16">
      <h1 className="h-display">{title}</h1>
      {intro && <p className="mt-6 text-2xl font-medium leading-snug">{intro}</p>}
      <div className="prose-c mt-10">{children}</div>
    </div>
  );
}
