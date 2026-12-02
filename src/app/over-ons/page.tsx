import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/over-ons" },
  title: "Over ons",
  description:
    "HoodFash is gemaakt voor mensen die op willen vallen met stijl, luxe en een sterke uitstraling.",
};

const pillars = [
  {
    numeral: "I",
    title: "Premium kwaliteit",
    text: "Elk stuk wordt met de hand gecontroleerd voordat het de deur uit gaat. Geen dropshipping, geen verrassingen.",
  },
  {
    numeral: "II",
    title: "Scherp geprijsd",
    text: "Door rechtstreeks in te kopen houden we de marge laag en de kwaliteit hoog. Daar profiteer jij van.",
  },
  {
    numeral: "III",
    title: "Snel bij je thuis",
    text: "Voor 17:00 besteld, binnen één tot twee werkdagen in huis. Je wordt bijgehouden via mail en WhatsApp.",
  },
];

export default function OverOnsPage() {
  return (
    <>
      <PageIntro
        eyebrow="The story of Hoodfash"
        title="Fashion met karakter"
        intro="HoodFash is gemaakt voor mensen die op willen vallen met stijl, luxe en een sterke uitstraling. Kleding die direct laat zien wie je bent."
      />

      <Section tone="bone" large>
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden bg-sand">
            <Image
              src="https://wp.hoodfash.com/wp-content/uploads/2026/10/WhatsApp-Image-2026-10-06-at-11.51.01-768x1025.jpeg"
              alt="HoodFash collectie"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              unoptimized
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="eyebrow mb-5">Waar we voor staan</p>
            <p className="text-[16px] leading-relaxed text-ink-soft">
              Wat begon als een kleine selectie designerstukken groeide uit tot
              een van de best beoordeelde streetwear-adressen van Nederland.
              Inmiddels gingen er meer dan {siteConfig.happyCustomers} klanten
              door onze handen, en dat aantal groeit elke week.
            </p>
            <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
              We geloven dat premium kleding niet onbereikbaar hoeft te zijn.
              Daarom werken we met een scherpe marge, een eerlijke prijs en een
              service waar je echt iemand aan de lijn krijgt.
            </p>

            <div className="mt-10 flex flex-col divide-y divide-[color:var(--color-line)] border-y border-line">
              {pillars.map((pillar) => (
                <div key={pillar.numeral} className="flex gap-6 py-6">
                  <span className="font-[family-name:var(--font-playfair)] text-[28px] leading-none text-camel">
                    {pillar.numeral}
                  </span>
                  <div>
                    <h2 className="mb-2 text-[11.5px] uppercase tracking-[0.22em]">
                      {pillar.title}
                    </h2>
                    <p className="text-[14px] text-ink-soft">{pillar.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/collectie" className="pill pill-navy">
                Shop de collectie
              </Link>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-outline"
              >
                Stuur ons een appje
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
