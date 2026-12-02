import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/verzendbeleid" },
  title: "Verzendbeleid",
  description:
    "Voor 17:00 besteld, binnen 1 tot 2 werkdagen in huis met PostNL. Gratis verzending vanaf € 300.",
};

/**
 * These are the shop's own rates, read from its shipping zones — not a
 * second set maintained here. Zone "Nederland" carries PostNL at 9.99 and
 * registered at 20.00; everywhere else falls in the catch-all zone at
 * 14.99. Free shipping is set at 300 in both.
 *
 * This page promised 4.95 and free over 100, which the checkout never
 * honoured. If a rate changes in WooCommerce, change it here too.
 */
const rows = [
  ["Nederland, PostNL", "1 – 2 werkdagen", "€ 9,99"],
  ["Nederland, aangetekend", "1 – 2 werkdagen", "€ 20,00"],
  ["Nederland, vanaf € 300", "1 – 2 werkdagen", "Gratis"],
  ["Buiten Nederland", "3 – 6 werkdagen", "€ 14,99"],
  ["Buiten Nederland, vanaf € 300", "3 – 6 werkdagen", "Gratis"],
];

const faq = [
  {
    q: "Wanneer wordt mijn bestelling verstuurd?",
    a: "Bestel je op een werkdag vóór 17:00, dan gaat je pakket diezelfde dag nog de deur uit. Bestellingen in het weekend verzenden we op maandag.",
  },
  {
    q: "Hoe volg ik mijn pakket?",
    a: "Zodra je bestelling is overgedragen aan de vervoerder ontvang je een trackingcode per e-mail én via WhatsApp. Daarmee volg je je pakket tot aan de deur.",
  },
  {
    q: "Kan ik mijn adres nog wijzigen?",
    a: "Zolang je pakket nog niet verzonden is kunnen we het adres aanpassen. Stuur ons zo snel mogelijk een appje met je ordernummer.",
  },
  {
    q: "Wat als mijn pakket niet aankomt?",
    a: "Neem contact met ons op. Elk pakket gaat met track & trace de deur uit, dus we kunnen precies zien waar het is blijven steken. We starten een onderzoek bij PostNL en sturen bij verlies kosteloos een nieuwe bestelling.",
  },
];

export default function VerzendbeleidPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Verzendbeleid"
        intro="Voor 17:00 besteld, binnen één tot twee werkdagen in huis met PostNL. Vanaf € 300 verzenden we gratis."
      />

      <Section tone="bone">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-6">Tarieven en levertijden</p>
            <div className="border-t border-line">
              {rows.map(([region, time, price]) => (
                <div
                  key={region}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-4"
                >
                  <span className="text-[12px] uppercase tracking-[0.16em]">
                    {region}
                  </span>
                  <span className="text-[14px] text-ink-soft">{time}</span>
                  <span
                    className={`tabular w-20 text-right text-[14px] ${
                      price === "Gratis" ? "text-forest" : ""
                    }`}
                  >
                    {price}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[13px] text-ink-muted">
              Alle genoemde levertijden gelden vanaf het moment van verzending
              en zijn een indicatie, geen garantie.
            </p>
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

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill-navy mt-8"
            >
              Vraag het via WhatsApp
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
