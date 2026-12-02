import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { TrustpilotBadge } from "@/components/TrustpilotBadge";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/veilig-betalen" },
  title: "Veilig betalen",
  description:
    "Betaal met iDEAL via je eigen bank. Wij zien je bankgegevens nooit, en je bestelling is verzekerd verzonden met track & trace.",
};

const steps = [
  {
    numeral: "01",
    title: "Je kiest iDEAL",
    text: "Bij het afrekenen kies je iDEAL. Je vult alleen je naam, adres en contactgegevens in — nooit een pasnummer of pincode.",
  },
  {
    numeral: "02",
    title: "Je betaalt bij je eigen bank",
    text: "Je gaat door naar de vertrouwde omgeving van je eigen bank of bank-app. Daar keur je de betaling goed, precies zoals je gewend bent.",
  },
  {
    numeral: "03",
    title: "Wij krijgen alleen het signaal",
    text: "Je bank laat ons weten dat er betaald is. Je rekeningnummer, inloggegevens en saldo blijven bij de bank. Die zien wij niet, en slaan wij dus ook niet op.",
  },
  {
    numeral: "04",
    title: "Je krijgt bevestiging",
    text: "Direct na je betaling krijg je een bevestiging per e-mail met je bestelnummer. Bewaar die; daarmee kunnen we je altijd terugvinden.",
  },
];

const guarantees = [
  {
    title: "Geen kaartgegevens bij ons",
    text: "Omdat iDEAL via je eigen bank loopt, komen er nooit bank- of pasgegevens op onze servers terecht. Er valt bij ons dus niets te stelen.",
  },
  {
    title: "Versleutelde verbinding",
    text: "De hele winkel draait op een versleutelde verbinding. Alles wat je invult — je adres, je telefoonnummer — gaat beveiligd over de lijn.",
  },
  {
    title: "Een echt bedrijf, bereikbaar",
    text: "Geen anoniem webshopje. Je krijgt bij ons een mens aan de lijn via WhatsApp, meestal binnen een paar minuten.",
  },
  {
    title: "Verzekerd verzonden",
    text: "Elk pakket gaat met track & trace de deur uit. Raakt het onderweg kwijt, dan is dat ons probleem en niet het jouwe.",
  },
];

const faq = [
  {
    q: "Welke betaalmethodes kan ik gebruiken?",
    a: "iDEAL, voor iedere Nederlandse bank. Bestel je vanuit België, dan kun je daarnaast kiezen voor een gewone bankoverschrijving; je bestelling gaat dan de deur uit zodra het bedrag binnen is.",
  },
  {
    q: "Wanneer wordt het bedrag afgeschreven?",
    a: "Meteen. Bij iDEAL keur je de betaling zelf goed in je bank-app, en het bedrag staat direct vast. Er wordt nooit iets afgeschreven zonder dat jij er zelf op hebt gedrukt.",
  },
  {
    q: "Ik heb betaald maar zie geen bevestiging. Wat nu?",
    a: "Kijk eerst even in je spam. Staat hij daar ook niet, app ons dan met het bedrag en het tijdstip van je betaling — we zoeken je bestelling erbij en sturen de bevestiging opnieuw.",
  },
  {
    q: "Mijn betaling is mislukt, is er nu geld weg?",
    a: "Nee. Bij een mislukte of afgebroken iDEAL-betaling gaat er niets van je rekening af. Je kunt het gewoon opnieuw proberen; er ontstaat geen tweede bestelling.",
  },
  {
    q: "Krijg ik een factuur?",
    a: "Je bevestigingsmail is tegelijk je factuur, met alle artikelen, het btw-bedrag en je bestelnummer erop. Heb je er een op bedrijfsnaam nodig, vraag het ons dan even.",
  },
];

export default function VeiligBetalenPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Veilig betalen"
        intro="Je betaalt met iDEAL, in de vertrouwde omgeving van je eigen bank. Wij krijgen alleen te horen dát er betaald is — je bankgegevens zien we nooit."
      />

      <Section tone="bone">
        <div className="flex flex-col items-start gap-8 border-b border-line pb-12 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <Image
              src={siteConfig.idealMark}
              alt="iDEAL"
              width={64}
              height={56}
              className="h-12 w-auto"
              unoptimized
            />
            <div>
              <p className="caps text-[12px]">iDEAL</p>
              <p className="mt-1 text-[14px] text-ink-soft">
                Voor iedere Nederlandse bank
              </p>
            </div>
          </div>
          <TrustpilotBadge size="sm" full />
        </div>
      </Section>

      <Section tone="ivory">
        <p className="eyebrow mb-10">Zo verloopt je betaling</p>
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.numeral} className="border-t border-line-strong pt-5">
              <p className="tabular text-[12px] text-ink-muted">{step.numeral}</p>
              <h2 className="caps mt-3 text-[13px]">{step.title}</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="bone">
        <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-6">Waar je op kunt rekenen</p>
            <div className="border-t border-line">
              {guarantees.map((item) => (
                <div key={item.title} className="border-b border-line py-5">
                  <h2 className="caps text-[12px]">{item.title}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-6">Veelgestelde vragen</p>
            <div className="border-t border-line">
              {faq.map((item) => (
                <details key={item.q} className="group border-b border-line">
                  <summary className="cursor-pointer list-none py-4 text-[12px] uppercase tracking-[0.16em] marker:content-none">
                    {item.q}
                  </summary>
                  <p className="pb-5 text-[14px] leading-relaxed text-ink-soft">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-navy"
              >
                Vraag het via WhatsApp
              </a>
              <Link href="/collectie" className="pill">
                Naar de collectie
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
