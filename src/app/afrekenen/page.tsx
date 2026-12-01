import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { CheckoutView } from "@/components/shop/CheckoutView";

export const metadata: Metadata = {
  title: "Afrekenen",
  robots: { index: false, follow: false },
};

export default function AfrekenenPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Bestellen"
        title="Afrekenen"
        intro="Nog één stap. Je betaalt veilig met iDEAL via je eigen bank."
      />
      <Section tone="bone">
        <CheckoutView />
      </Section>
    </main>
  );
}
