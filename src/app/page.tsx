import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import ProductSection from "@/components/ProductSection";
import CategoryGrid from "@/components/CategoryGrid";
import DealBanner from "@/components/DealBanner";
import BrandMarquee from "@/components/BrandMarquee";
import SocialProof from "@/components/SocialProof";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import {
  getNewProducts,
  getFeaturedProducts,
  getSaleProducts,
} from "@/data/products";

export default function Home() {
  const newProducts = getNewProducts();
  const featured = getFeaturedProducts();
  const saleProducts = getSaleProducts();

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <ProductSection
          title="NIEUW BINNEN"
          subtitle="Just Dropped"
          products={newProducts}
          viewAllHref="/collectie?cat=nieuw"
        />
        <CategoryGrid />
        <DealBanner />
        <ProductSection
          title="BEST VERKOCHT"
          subtitle="Fan Favorites"
          products={featured}
          viewAllHref="/collectie?cat=best-verkocht"
          accent
        />
        <BrandMarquee />
        <ProductSection
          title="SALE"
          subtitle="Tot 80% Korting"
          products={saleProducts}
          viewAllHref="/collectie?cat=sale"
        />
        <SocialProof />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
