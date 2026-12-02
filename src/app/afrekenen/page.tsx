import type { Metadata } from "next";
import { Section } from "@/components/Section";
import { CheckoutView } from "@/components/shop/CheckoutView";

export const metadata: Metadata = {
  title: "Afrekenen",
  robots: { index: false, follow: false },
};

export default function AfrekenenPage() {
  return (
    <main>
      {/* No black band and no breadcrumbs: a checkout should get out of
          the way, which is how the shop's own checkout reads. */}
      <Section tone="bone">
        <h1 className="h-display mb-8 text-[clamp(26px,4vw,40px)]">Afrekenen</h1>
        <CheckoutView />
      </Section>
    </main>
  );
}
