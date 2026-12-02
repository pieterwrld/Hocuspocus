import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { OrderSummary } from "@/components/shop/OrderSummary";
import { getOrderFor } from "@/lib/wooAdmin";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Bedankt voor je bestelling",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Where a customer lands after paying.
 *
 * WooCommerce sends them here with the order number and its order key —
 * the same secret the shop uses for guest orders. With both, the real
 * order is fetched and shown, so the page states what actually happened
 * instead of assuming the payment went through. Arriving without a key,
 * or with a wrong one, still gives a sensible page; it just cannot show
 * the details.
 */
export default async function BedanktPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; key?: string }>;
}) {
  const params = await searchParams;
  const id = Number((params.order ?? "").replace(/[^0-9]/g, ""));
  const key = params.key?.trim();

  const found = id && key ? await getOrderFor(id, { key }) : null;
  const order = found?.ok ? found.data : undefined;

  const paid = order
    ? ["processing", "completed"].includes(order.status)
    : null;

  return (
    <main>
      <PageIntro
        eyebrow={paid === false ? "Bijna" : "Gelukt"}
        title={
          paid === false
            ? "We wachten nog op je betaling"
            : "Bedankt voor je bestelling"
        }
        intro={
          paid === false
            ? "Je bestelling staat klaar, maar de betaling is nog niet bij ons binnen. Hieronder zie je de actuele stand."
            : order
              ? `Je betaling is binnen, ${order.firstName || "en alles staat genoteerd"}. Je krijgt de bevestiging per e-mail.`
              : "Je bestelling is bij ons binnen. Je krijgt een bevestiging per e-mail zodra alles rond is."
        }
      />

      <Section tone="bone">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-20">
          <div className="w-full lg:max-w-[640px]">
            {order ? (
              <OrderSummary order={order} />
            ) : (
              <div className="max-w-[56ch]">
                {id > 0 && (
                  <p className="text-[15px] text-ink-soft">
                    Je bestelnummer is{" "}
                    <strong className="tabular font-semibold text-ink">
                      #{id}
                    </strong>
                    . Bewaar dit nummer als je contact met ons opneemt.
                  </p>
                )}
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                  De details van je bestelling staan in de bevestigingsmail.
                  Kun je die niet vinden, kijk dan ook even in je spam.
                </p>
                <Link href="/mijn-account" className="pill mt-6">
                  Bestelling opzoeken
                </Link>
              </div>
            )}
          </div>

          <aside className="w-full max-w-[36ch] shrink-0">
            <p className="eyebrow mb-5">Hoe nu verder</p>
            <div className="border-t border-line">
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Bevestiging per e-mail</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Die komt binnen een paar minuten. Staat hij er niet, kijk dan
                  in je spam voor je ons appt.
                </p>
              </div>
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Track &amp; trace</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Zodra je pakket bij PostNL ligt, sturen we je de code per
                  e-mail en via WhatsApp.
                </p>
              </div>
              <div className="border-b border-line py-4">
                <p className="caps text-[12px]">Iets niet goed?</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                  Zolang je pakket niet verzonden is, kunnen we je adres of je
                  maat nog aanpassen. App ons met je bestelnummer.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-navy"
              >
                App de klantenservice
              </a>
              <Link href="/collectie" className="pill">
                Verder winkelen
              </Link>
            </div>
          </aside>
        </div>
      </Section>
    </main>
  );
}
