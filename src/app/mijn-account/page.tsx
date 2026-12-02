import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { OrderLookup } from "@/components/shop/OrderLookup";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Mijn bestelling",
  description:
    "Zoek je bestelling op met je bestelnummer en e-mailadres. Geen account nodig.",
  robots: { index: false, follow: true },
};

/**
 * What used to be "Mijn account".
 *
 * The shop has no registered customers at all — every order is placed as
 * a guest — so a login would be a door onto an empty room. What people
 * actually came to this address for is one thing: where is my order. So
 * that is what it does.
 */
export default function MijnAccountPage() {
  return (
    <>
      <PageIntro
        eyebrow="Klantenservice"
        title="Mijn bestelling"
        intro="Zoek je bestelling op met het nummer uit je bevestigingsmail. Je hoeft nergens voor in te loggen."
      />

      <Section tone="bone">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-24">
          <OrderLookup />

          <div className="max-w-[46ch]">
            <p className="eyebrow mb-6">Geen account nodig</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">
              Bij HOODFASH reken je af als gast. Je maakt geen account aan,
              bedenkt geen wachtwoord en wij bewaren geen inloggegevens. Je
              bestelnummer en je e-mailadres zijn genoeg om je bestelling
              terug te vinden.
            </p>

            <div className="mt-9 border-t border-line">
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Bestelnummer kwijt?</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Zoek in je mail op HOODFASH. Lukt dat niet, app ons dan met
                  je naam en de datum van je bestelling — we zoeken hem erbij.
                </p>
              </div>
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Adres of maat wijzigen</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Zolang je pakket nog niet verzonden is, passen we het voor
                  je aan. App ons met je bestelnummer.
                </p>
              </div>
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Ruilen of retour</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Je hebt veertien dagen de tijd.{" "}
                  <Link href="/retourbeleid" className="underline">
                    Lees het retourbeleid
                  </Link>
                  .
                </p>
              </div>
            </div>

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill-navy mt-8"
            >
              App de klantenservice
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
