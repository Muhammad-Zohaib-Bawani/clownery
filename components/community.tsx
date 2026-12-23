import { COMMUNITY, SITE } from "@/lib/config";

/** Customer photos in their Clownery tees. Renders nothing until COMMUNITY.enabled is on and photos are listed (lib/config.ts). */
export function Community() {
  if (!COMMUNITY.enabled || !COMMUNITY.items.length) return null;
  return (
    <section aria-labelledby="community-h" className="py-10 sm:py-14" data-reveal>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
        <div>
          <h2 id="community-h" className="h-section text-ink">The Clownery community</h2>
          <p className="mt-2 text-sm text-muted sm:text-base">Real people, real tees, questionable life choices.</p>
        </div>
        {SITE.social.instagram && (
          <a href={SITE.social.instagram} target="_blank" rel="noopener" className="text-sm font-semibold text-brand-dark underline-offset-4 hover:underline">
            Tag us to get featured
          </a>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {COMMUNITY.items.map((c) => (
          <li key={c.src}>
            <figure className="overflow-hidden rounded-card bg-card">
              <img src={c.src} alt={`${c.name} wearing Clownery`} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
              <figcaption className="px-3 py-2.5 text-sm">
                <span className="font-semibold text-ink">{c.name}</span>
                {c.caption && <span className="block text-xs text-muted">{c.caption}</span>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
