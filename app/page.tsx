import type { Metadata } from "next";
import ExperienciaHomeEntry from "@/components/experiencia-wow/ExperienciaHomeEntry";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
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
import { isNavidadFestiveEnabled } from "@/lib/navidad-festive";
import ChristmasMusicToggle from "@/components/navidad/ChristmasMusicToggle";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 120;

export default async function Home() {
  if (isExperienciaWowEnabled()) {
    return <ExperienciaHomeEntry />;
  }

  const { products, heroItems, demoMode } = await getHomeData();
  const showNavidad = isNavidadSeasonActive();
  const festive = showNavidad && isNavidadFestiveEnabled();
  const galleryItems = festive ? buildNavidadCakeGallery(products) : [];

  return (
    <>
      <Navbar />
      <main>
        <HeroFull initialItems={heroItems} festive={festive} />
        {showNavidad && (
          <SeasonalNavidadSection
            products={products}
            galleryItems={galleryItems}
            festive={festive}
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
      {festive && <ChristmasMusicToggle />}
    </>
  );
}