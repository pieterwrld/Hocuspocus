import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/retourbeleid" },
  title: "Omruilbeleid",
  description:
    "Past het niet? Binnen 14 dagen omruilen voor de juiste maat, of shoptegoed ter waarde van je bestelling.",
};

const steps = [
  {
    numeral: "01",
    title: "Meld je retour aan",
    text: "Stuur ons binnen 14 dagen na ontvangst een appje of mail met je ordernummer en welk artikel je wilt ruilen. Je krijgt dan de retourinstructies.",
  },
  {
    numeral: "02",
    title: "Pak het zorgvuldig in",
    text: "Doe het artikel met alle labels er nog aan terug in de originele verpakking. Schoenen gaan terug in de onbeschadigde schoenendoos, en die doos weer in een verzenddoos.",
  },
  {
    numeral: "03",
    title: "Verstuur het pakket",
    text: "Je ontvangt van ons het retouradres. De retourkosten zijn voor eigen rekening, tenzij het aan ons lag. Bij je volgende bestelling brengen we die kosten in mindering.",
  },
  {
    numeral: "04",
    title: "De juiste maat of shoptegoed",
    text: "Zodra je retour binnen is en gecontroleerd, sturen we de juiste maat op. Is die er niet, dan krijg je shoptegoed ter waarde van je bestelling als couponcode per e-mail.",
  },
];

const conditions = [
  "Je meldt je retour binnen 14 dagen na ontvangst aan.",
  "Het artikel is ongedragen en onbeschadigd. Passen mag natuurlijk wel.",
  "Alle originele labels en tags zitten er nog aan.",
  "Schoenen gaan terug in de originele, onbeschadigde schoenendoos.",
  "Sieraden, parfums en ondergoed kunnen om hygiënische redenen niet retour.",
  "Is de retour beschadigd of verder gebruikt dan nodig om het te beoordelen, dan kunnen we een waardevermindering in rekening brengen.",
];

export default function RetourbeleidPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Omruilbeleid"
        intro="Past het toch niet? Je hebt 14 dagen de tijd om te ruilen voor de juiste maat. We betalen niet terug in geld, maar geven shoptegoed ter waarde van je bestelling."
      />

      <Section tone="bone">
        <p className="eyebrow mb-8">Zo werkt het</p>
        <div className="grid gap-px bg-[color:var(--color-line)] md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <div key={step.numeral} className="bg-bone p-7">
              <span className="tabular block text-[11px] tracking-[0.24em] text-camel">
                {step.numeral}
              </span>
              <h2 className="mb-3 mt-4 text-[12px] uppercase tracking-[0.2em]">
                {step.title}
              </h2>
              <p className="text-[14px] leading-relaxed text-ink-soft">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="ivory">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-6">Voorwaarden</p>
            <ul className="border-t border-line">
              {conditions.map((condition) => (
                <li
                  key={condition}
                  className="border-b border-line py-4 text-[14px] leading-relaxed text-ink-soft"
                >
                  {condition}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center border border-line-strong p-8 md:p-10">
            <p className="eyebrow mb-4">Hulp nodig?</p>
            <h2 className="h-display mb-4 text-[clamp(22px,3vw,34px)]">
              We regelen het met je
            </h2>
            <p className="mb-5 text-[15px] leading-relaxed text-ink-soft">
              Twijfel je over een maat of wil je weten of iets geruild kan
              worden? Stuur ons een appje, meestal heb je binnen een paar
              minuten antwoord.
            </p>
            <p className="mb-7 border-l-2 border-ink pl-4 text-[14px] leading-relaxed text-ink-soft">
              Goed om te weten: we betalen niet terug in geld. Je ruilt voor
              de juiste maat, of je krijgt shoptegoed ter waarde van je
              bestelling. Dat tegoed komt als couponcode per e-mail, geldt op
              de hele collectie en is 14 dagen geldig.
            </p>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill-navy self-start"
            >
              Stuur ons een appje
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
