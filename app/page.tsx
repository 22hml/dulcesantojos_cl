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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 120;

export default async function Home() {
  const { products, heroItems, demoMode } = await getHomeData();
  const showNavidad = isNavidadSeasonActive();

  return (
    <>
      <Navbar />
      <main>
        <HeroFull initialItems={heroItems} />
        {showNavidad && <SeasonalNavidadSection products={products} />}
        <TrustBar />
        <MarqueeBar />
        <Catalog initialProducts={products} demoMode={demoMode} />
        <CategoryExploreLinks />
        <HowItWorks />
        <FeaturesBar />
      </main>
      <SiteFooter />
      <CartLayer />
    </>
  );
}
