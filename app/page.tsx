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
import { isNavidadFestiveEnabled } from "@/lib/navidad-festive";
import { isNavidadSeasonActive } from "@/lib/seasonal";
import ChristmasMusicToggle from "@/components/navidad/ChristmasMusicToggle";
import HomeFeaturedSection from "@/components/HomeFeaturedSection";
import HomeModeSync from "@/components/HomeModeSync";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 120;

type Props = {
  searchParams: { mode?: string };
};

export default async function Home({ searchParams }: Props) {
  const { products, heroItems, demoMode } = await getHomeData();
  const festive =
    isNavidadSeasonActive() && isNavidadFestiveEnabled();

  return (
    <>
      <HomeModeSync modeParam={searchParams.mode} />
      <Navbar />
      <main>
        <HeroFull initialItems={heroItems} festive={festive} />
        <HomeFeaturedSection />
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