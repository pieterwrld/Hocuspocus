import { Hero } from "@/components/Hero";
import { UspMarquee } from "@/components/home/UspMarquee";
import { CyberBand } from "@/components/home/CyberBand";
import { TabbedRail } from "@/components/home/TabbedRail";
import { DealOfTheWeek } from "@/components/home/DealOfTheWeek";
import { ShopGrid } from "@/components/home/ShopGrid";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { DealSection } from "@/components/home/DealSection";
import { BrandStrip } from "@/components/home/BrandStrip";
import { Trustpilot } from "@/components/home/Trustpilot";
import { StorySection } from "@/components/home/StorySection";

export default function HomePage() {
  return (
    <>
      <Hero />

      <UspMarquee tone="neon" duration={44} />

      {/* Nieuw and Bestsellers sit high: the fastest route into the catalogue */}
      <DealOfTheWeek />

      <ShopGrid />

      {/* The campaign band before the category index */}
      <CyberBand />

      <CategoryGrid />

      <TabbedRail />

      <DealSection />

      <BrandStrip />

      <Trustpilot />

      <StorySection />
    </>
  );
}
