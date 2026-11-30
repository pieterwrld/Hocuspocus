import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Retour- en omruilbeleid",
  description:
    "Niet goed? Binnen 14 dagen retourneren of omruilen. Zo werkt het.",
};

const steps = [
  {
    numeral: "01",
    title: "Meld je retour aan",
    text: "Stuur ons binnen 14 dagen na ontvangst een appje of mail met je ordernummer en welk artikel je wilt retourneren of ruilen.",
  },
  {
    numeral: "02",
    title: "Pak het zorgvuldig in",
    text: "Doe het artikel met alle labels er nog aan terug in de originele verpakking. Voeg de pakbon of je ordernummer toe.",
  },
  {
    numeral: "03",
    title: "Verstuur het pakket",
    text: "Je ontvangt van ons het retouradres. De kosten van de retourzending zijn voor eigen rekening, tenzij het artikel beschadigd of verkeerd geleverd is.",
  },
  {
    numeral: "04",
    title: "Geld terug of omruilen",
    text: "Zodra je retour binnen is en gecontroleerd, storten we het bedrag binnen 5 werkdagen terug — of we sturen direct de juiste maat op.",
  },
];

const conditions = [
  "Het artikel is ongedragen, ongewassen en onbeschadigd.",
  "Alle originele labels zitten er nog aan.",
  "De melding is binnen 14 dagen na ontvangst gedaan.",
  "Sieraden, parfums en ondergoed kunnen om hygiënische redenen niet retour.",
  "Afgeprijsde artikelen kunnen geruild worden, maar niet worden terugbetaald.",
];

export default function RetourbeleidPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Retour- en omruilbeleid"
        intro="Past het toch niet, of is het niet wat je ervan verwachtte? Je hebt 14 dagen de tijd om te ruilen of te retourneren."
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
            <p className="mb-7 text-[15px] leading-relaxed text-ink-soft">
              Twijfel je over een maat of wil je weten of iets geruild kan
              worden? Stuur ons een appje — meestal heb je binnen een paar
              minuten antwoord.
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
