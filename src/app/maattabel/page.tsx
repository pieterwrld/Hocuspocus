import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/maattabel" },
  title: "Maattabel",
  description:
    "Vind je maat voor kleding, jassen, jeans en schoenen. Twijfel je? Stuur ons een appje.",
};

interface Table {
  title: string;
  note?: string;
  head: string[];
  rows: string[][];
}

const tables: Table[] = [
  {
    title: "Kleding & jassen (heren)",
    note: "Meet rond het breedste punt van je borst en je natuurlijke taille.",
    head: ["Maat", "Borst (cm)", "Taille (cm)", "Lengte (cm)"],
    rows: [
      ["S", "88 – 94", "74 – 80", "168 – 176"],
      ["M", "95 – 101", "81 – 87", "174 – 182"],
      ["L", "102 – 108", "88 – 94", "180 – 188"],
      ["XL", "109 – 115", "95 – 101", "186 – 193"],
      ["XXL", "116 – 124", "102 – 110", "190 – 198"],
    ],
  },
  {
    title: "Jeans & broeken",
    note: "De maat staat voor de taillewijdte in inches.",
    head: ["Maat", "Taille (cm)", "Heup (cm)", "NL-maat"],
    rows: [
      ["28", "71 – 74", "88 – 91", "44"],
      ["30", "76 – 79", "93 – 96", "46"],
      ["32", "81 – 84", "98 – 101", "48"],
      ["34", "86 – 89", "103 – 106", "50"],
      ["36", "91 – 94", "108 – 111", "52"],
    ],
  },
  {
    title: "Schoenen",
    note: "Meet je voet staand, van hiel tot langste teen, aan het eind van de dag.",
    head: ["EU", "UK", "US", "Voetlengte (cm)"],
    rows: [
      ["40", "6,5", "7", "25,0"],
      ["41", "7,5", "8", "25,7"],
      ["42", "8", "8,5", "26,4"],
      ["43", "9", "9,5", "27,1"],
      ["44", "9,5", "10", "27,8"],
      ["45", "10,5", "11", "28,5"],
    ],
  },
];

export default function MaattabelPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Maattabel"
        intro="Onze maten vallen over het algemeen normaal. Zit je tussen twee maten in, neem dan de grotere, zeker bij jassen en hoodies."
      />

      <Section tone="bone">
        <div className="flex flex-col gap-16">
          {tables.map((table) => (
            <div key={table.title}>
              <h2 className="h-display mb-2 text-[clamp(20px,2.6vw,30px)]">
                {table.title}
              </h2>
              {table.note && (
                <p className="mb-6 max-w-[62ch] text-[14px] text-ink-soft">
                  {table.note}
                </p>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left">
                  <thead>
                    <tr className="border-y border-line-strong">
                      {table.head.map((cell) => (
                        <th
                          key={cell}
                          scope="col"
                          className="py-3 pr-6 text-[10px] font-medium uppercase tracking-[0.24em] text-ink-muted"
                        >
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-line">
                        <th
                          scope="row"
                          className="py-3.5 pr-6 text-left text-[12px] uppercase tracking-[0.18em]"
                        >
                          {row[0]}
                        </th>
                        {row.slice(1).map((cell, i) => (
                          <td
                            key={i}
                            className="tabular py-3.5 pr-6 text-[14px] text-ink-soft"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="navy">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow mb-3 text-camel-soft">Twijfel je nog?</p>
            <h2 className="h-display text-[clamp(22px,3vw,36px)]">
              Vraag het ons even
            </h2>
            <p className="mt-3 max-w-[48ch] text-[15px] text-ink-invert/75">
              Stuur een appje met je lengte, gewicht en het artikel waar je naar
              kijkt, dan zeggen we welke maat je moet hebben.
            </p>
          </div>
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pill pill-light shrink-0"
          >
            Stuur ons een appje
          </a>
        </div>
      </Section>
    </>
  );
}
