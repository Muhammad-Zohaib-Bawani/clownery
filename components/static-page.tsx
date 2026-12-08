import { PageHero, panel } from "./page-hero";

export function StaticPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="pb-4">
      <PageHero crumbs={[{ label: title }]} title={title}>
        {intro && <p className="mt-3 max-w-xl text-base text-ink/80 sm:text-lg">{intro}</p>}
      </PageHero>
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-[45px] sm:pt-8">
        <div className={`${panel} prose-c mx-auto max-w-3xl`}>{children}</div>
      </div>
    </div>
  );
}
