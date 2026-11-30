import { Hero } from "@/components/Hero";
import { UspMarquee } from "@/components/home/UspMarquee";
import { DealOfTheWeek } from "@/components/home/DealOfTheWeek";
import { BlackFridayDeals } from "@/components/home/BlackFridayDeals";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { ProductRail } from "@/components/home/ProductRail";
import { EditorialBanner } from "@/components/home/EditorialBanner";
import { DealSection } from "@/components/home/DealSection";
import { BrandStrip } from "@/components/home/BrandStrip";
import { ReviewSlider } from "@/components/home/ReviewSlider";
import { Trustpilot } from "@/components/home/Trustpilot";
import { StorySection } from "@/components/home/StorySection";
import { WhatsAppCta } from "@/components/home/WhatsAppCta";
import {
  getNewProducts,
  getProductsByCategory,
  products,
} from "@/data/products";

export default function HomePage() {
  const winterjassen = getProductsByCategory("winterjassen").slice(0, 10);
  const trainingspakken = getProductsByCategory("trainingspakken").slice(0, 10);
  const schoenen = getProductsByCategory("schoenen-heren").slice(0, 10);
  const nieuw = getNewProducts().length
    ? getNewProducts()
    : products.slice(0, 10);

  return (
    <>
      <Hero />

      <UspMarquee tone="navy" duration={40} />

      <DealOfTheWeek />

      <BlackFridayDeals />

      <CategoryCarousel />

      <UspMarquee tone="sand" duration={46} reverse />

      <ProductRail
        eyebrow="Winterklaar"
        title="Winterjassen"
        products={winterjassen}
        href="/collectie/winterjassen"
        tone="ivory"
      />

      <EditorialBanner
        image="https://hoodfash.com/wp-content/uploads/2026/10/Luxe-modewinkel-met-designermerken.jpg"
        eyebrow="Meer dan 1150+ tevreden klanten"
        title="Bekijk de bestsellers"
        intro="De stukken die bij ons het hardst gaan — en waarom klanten terugkomen."
        actions={[
          { label: "Shop bestsellers", href: "/collectie/best-verkocht", variant: "light" },
          { label: "Shop nieuw", href: "/collectie/nieuw", variant: "navy" },
        ]}
      />

      <DealSection />

      <ProductRail
        eyebrow="Net binnen"
        title="Nieuwe collectie"
        products={nieuw}
        href="/collectie/nieuw"
      />

      <BrandStrip />

      <ProductRail
        eyebrow="Van kop tot teen"
        title="Trainingspakken"
        products={trainingspakken}
        href="/collectie/trainingspakken"
        tone="ivory"
      />

      <ReviewSlider />

      <EditorialBanner
        image="https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneakers-met-verpakking-1-600x800.png"
        eyebrow="De beste schoenen"
        title="Ontdek onze schoenen"
        intro="Van sneakers tot loafers — exclusieve modellen, scherp geprijsd."
        actions={[
          { label: "Shop schoenen", href: "/collectie/schoenen-heren", variant: "light" },
          { label: "Shop slippers", href: "/collectie/slippers-sandalen", variant: "navy" },
        ]}
      />

      <ProductRail
        eyebrow="Exclusief"
        title="Schoenen"
        products={schoenen}
        href="/collectie/schoenen-heren"
      />

      <Trustpilot />

      <StorySection />

      <WhatsAppCta />
    </>
  );
}
