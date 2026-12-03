import { Hero } from "@/components/Hero";
import { getCatalogue } from "@/lib/catalogue";
import { getBestsellerIds } from "@/lib/bestsellers";
import { getContent } from "@/lib/content";

/** Live data, cached for the catalogue window rather than frozen at build. */
export const revalidate = 900;
import { UspMarquee } from "@/components/home/UspMarquee";
import { CyberBand } from "@/components/home/CyberBand";
import { TabbedRail } from "@/components/home/TabbedRail";
import { DealOfTheWeek } from "@/components/home/DealOfTheWeek";
import { ShopGrid } from "@/components/home/ShopGrid";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { DealSection } from "@/components/home/DealSection";
import { BrandStrip } from "@/components/home/BrandStrip";
import { Trustpilot } from "@/components/home/Trustpilot";
import { MemberBand } from "@/components/Footer";
import { StorySection } from "@/components/home/StorySection";

export default async function HomePage() {
  // One cached read of the live shop feeds every section below, plus
  // what it has sold lately, which decides what leads the first grid.
  const [{ products }, bestsellerIds, content] = await Promise.all([
    getCatalogue(),
    getBestsellerIds(),
    getContent(),
  ]);

  return (
    <>
      <Hero />

      <UspMarquee tone="neon" duration={44} />

      {/* Nieuw and Bestsellers sit high: the fastest route into the catalogue */}
      <DealOfTheWeek catalogue={products} featuredSlug={content.featuredSlug} />

      <ShopGrid catalogue={products} bestsellerIds={bestsellerIds} />

      {/* The campaign band before the category index */}
      <CyberBand />

      <CategoryGrid />

      <TabbedRail catalogue={products} bestsellerIds={bestsellerIds} />

      <DealSection catalogue={products} />

      <BrandStrip catalogue={products} />

      <Trustpilot />

      <MemberBand />

      <StorySection />
    </>
  );
}
