import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/Section";
import { TrustpilotBadge } from "@/components/TrustpilotBadge";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Shop de volledige collectie",
  description:
    "Van sneakers tot jassen — alles op één plek. Snel verzonden, premium kwaliteit, eerlijke prijzen.",
  // A link-in-bio page has no business in search results; the shop itself does.
  robots: { index: false, follow: true },
};

/**
 * Only slugs the collection page actually resolves. It slugifies the
 * shop's own category names, so "-80% SALE" becomes "80-sale"; the rest
 * are category tiles that exist by that name.
 */
const links = [
  {
    href: "/collectie",
    label: "De volledige collectie",
    note: "Alles wat er is, op één plek",
  },
  {
    href: "/collectie/80-sale",
    label: "Tot 80% korting",
    note: "De sale, zolang de voorraad strekt",
  },
  {
    href: "/collectie/winterjassen",
    label: "Winterjassen",
    note: "Het seizoen waar we om bekend staan",
  },
  {
    href: "/collectie/schoenen-heren",
    label: "Schoenen",
    note: "De bekende modellen",
  },
];

/**
 * The address handed out on TikTok. It used to be a page on WordPress
 * whose only job was one button back to the shop; now it is part of the
 * shop, so there is no hop in between.
 */
export default function TikTokPage() {
  return (
    <main>
      <section className="bg-navy text-ink-invert">
        <div
          className="mx-auto flex w-full max-w-[1600px] flex-col items-center py-20 text-center md:py-28"
          style={{ paddingInline: "var(--gut)" }}
        >
          <TrustpilotBadge size="sm" full invert />

          <p className="eyebrow mt-8 text-camel-soft">Nr. 1 in kwaliteit</p>

          <h1 className="h-display mt-4 text-[clamp(38px,9vw,88px)] leading-[1.02]">
            Shop de volledige
            <span className="block text-camel">collectie</span>
          </h1>

          <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-ink-invert/75">
            Van sneakers tot jassen — alles op één plek. Binnen één tot twee
            werkdagen in huis, netjes verpakt, en een mens aan de lijn als er
            iets is.
          </p>

          <Link href="/collectie" className="btn-glass mt-10">
            Bekijk de winkel
          </Link>
        </div>
      </section>

      <Section tone="bone">
        <div className="mx-auto w-full max-w-[560px]">
          <div className="border-t border-line-strong">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-center justify-between gap-6 border-b border-line py-5 transition-colors duration-200 hover:bg-ivory"
              >
                <span>
                  <span className="caps block text-[13px]">{link.label}</span>
                  <span className="mt-1 block text-[14px] text-ink-soft">
                    {link.note}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="shrink-0 text-[18px] text-ink-muted transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            ))}

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-6 border-b border-line py-5 transition-colors duration-200 hover:bg-ivory"
            >
              <span>
                <span className="caps block text-[13px]">
                  Vraag iets via WhatsApp
                </span>
                <span className="mt-1 block text-[14px] text-ink-soft">
                  Meestal binnen een paar minuten antwoord
                </span>
              </span>
              <span
                aria-hidden
                className="shrink-0 text-[18px] text-ink-muted transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          </div>
        </div>
      </Section>
    </main>
  );
}
