import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";

export const metadata: Metadata = {
  title: "Bedankt voor je bestelling",
  robots: { index: false, follow: false },
};

export default async function BedanktPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;

  return (
    <main>
      <PageIntro
        eyebrow="Gelukt"
        title="Bedankt voor je bestelling"
        intro="Je betaling is in behandeling. Je krijgt een bevestiging per e-mail zodra alles rond is."
      />
      <Section tone="bone">
        <div className="flex flex-col items-start gap-5">
          {order && (
            <p className="text-[15px] text-ink-soft">
              Je bestelnummer is{" "}
              <strong className="tabular font-semibold text-ink">#{order}</strong>.
              Bewaar dit nummer als je contact met ons opneemt.
            </p>
          )}
          <p className="max-w-[56ch] text-[15px] leading-relaxed text-ink-soft">
            We pakken je bestelling zo snel mogelijk in. Voor 17:00 besteld
            betekent dat je pakket binnen twee werkdagen bij je thuis is, met
            track &amp; trace per e-mail.
          </p>
          <Link href="/collectie" className="pill pill-navy mt-2">
            Verder winkelen
          </Link>
        </div>
      </Section>
    </main>
  );
}
