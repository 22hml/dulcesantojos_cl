import HomeFeaturedGrid from "@/components/featured/HomeFeaturedGrid";
import { getHomeFeaturedData } from "@/lib/home-featured-data";

export default async function HomeFeaturedSection() {
  const { section, items } = await getHomeFeaturedData();
  if (!section?.enabled || items.length === 0) return null;

  return (
    <section
      id="destacados"
      className="border-y border-gold/20 bg-gradient-to-b from-gold/10 via-theme-base to-theme-base px-[4%] py-12 sm:px-[5%] sm:py-16"
      aria-labelledby="featured-heading"
    >
      <div className="mx-auto max-w-6xl">
        {section.badge && (
          <p className="mb-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold">
            {section.badge}
          </p>
        )}
        <h2
          id="featured-heading"
          className="font-bebas text-[clamp(2rem,4vw,2.8rem)] leading-none tracking-wide text-theme"
        >
          {section.title}
        </h2>
        {section.subtitle && (
          <p className="mt-4 max-w-2xl text-[0.9rem] leading-relaxed text-gray">
            {section.subtitle}
          </p>
        )}
        <HomeFeaturedGrid section={section} items={items} />
      </div>
    </section>
  );
}