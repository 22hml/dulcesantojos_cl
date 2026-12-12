import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HeroFull from "@/components/HeroFull";
import TrustBar from "@/components/TrustBar";
import MarqueeBar from "@/components/MarqueeBar";
import Catalog from "@/components/Catalog";
import CategoryExploreLinks from "@/components/CategoryExploreLinks";
import HowItWorks from "@/components/HowItWorks";
import FeaturesBar from "@/components/FeaturesBar";
import SiteFooter from "@/components/SiteFooter";
import CartLayer from "@/components/CartLayer";
import { getHomeData } from "@/lib/home-data";
import SeasonalNavidadSection from "@/components/SeasonalNavidadSection";
import { isNavidadSeasonActive } from "@/lib/seasonal";
import { buildNavidadCakeGallery } from "@/lib/navidad-cake-gallery";
import {
  isNavidadDesignEnabled,
  NAVIDAD_DESIGN_QUERY,
  parseNavidadDesignVariant,
} from "@/lib/navidad-design";
import { NavidadDesignProvider } from "@/components/navidad/NavidadDesignProvider";
import ChristmasMusicToggle from "@/components/navidad/ChristmasMusicToggle";
import { PRODUCTION_HERO_PREVIEW } from "@/lib/hero-preview-fallback";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 120;

type HomeProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { products, heroItems: loadedHero, demoMode } = await getHomeData();
  const designEnabled = isNavidadDesignEnabled();
  const heroItems =
    demoMode && designEnabled ? PRODUCTION_HERO_PREVIEW : loadedHero;
  const showNavidad = isNavidadSeasonActive();
  const rawDesign =
    typeof searchParams?.[NAVIDAD_DESIGN_QUERY] === "string"
      ? searchParams[NAVIDAD_DESIGN_QUERY]
      : undefined;
  const festiveVariant =
    showNavidad && designEnabled
      ? parseNavidadDesignVariant(rawDesign)
      : null;
  const galleryItems =
    showNavidad && designEnabled
      ? buildNavidadCakeGallery(products)
      : [];

  const page = (
    <>
      <Navbar />
      <main>
        <HeroFull initialItems={heroItems} />
        {showNavidad && (
          <SeasonalNavidadSection
            products={products}
            galleryItems={galleryItems}
            festiveVariant={festiveVariant}
          />
        )}
        <TrustBar />
        <MarqueeBar />
        <Catalog initialProducts={products} demoMode={demoMode} />
        <CategoryExploreLinks />
        <HowItWorks />
        <FeaturesBar />
      </main>
      <SiteFooter />
      <CartLayer />
      {showNavidad && designEnabled && <ChristmasMusicToggle />}
    </>
  );

  if (festiveVariant) {
    return (
      <NavidadDesignProvider variant={festiveVariant}>
        {page}
      </NavidadDesignProvider>
    );
  }

  return page;
}