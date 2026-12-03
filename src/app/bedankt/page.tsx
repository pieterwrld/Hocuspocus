import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { OrderSummary } from "@/components/shop/OrderSummary";
import { getOrderFor } from "@/lib/wooAdmin";
import { siteConfig } from "@/data/site";
import { formatPrice } from "@/lib/format";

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

  /**
   * A bank transfer is not a failed payment, it is one that has not
   * happened yet. Telling someone who just chose to transfer that "we are
   * still waiting" reads as an error on their side, so this page says what
   * the next step is instead.
   *
   * It also hands them the channel this shop actually answers on, with the
   * order number already typed into the message. Most people who pick this
   * method pick it because they want to talk to someone first; making them
   * find the number and retype it is where those orders go quiet.
   */
  const bankTransfer = order?.paymentMethod === "bacs";

  const whatsappUrl = order
    ? `${siteConfig.whatsappUrl}?text=${encodeURIComponent(
        `Hoi! Ik heb bestelling #${order.number} geplaatst en wil betalen via bankoverschrijving.`
      )}`
    : siteConfig.whatsappUrl;

  return (
    <main>
      <PageIntro
        eyebrow={
          bankTransfer ? "Bijna klaar" : paid === false ? "Bijna" : "Gelukt"
        }
        title={
          bankTransfer
            ? "Je bestelling staat genoteerd"
            : paid === false
              ? "We wachten nog op je betaling"
              : "Bedankt voor je bestelling"
        }
        intro={
          bankTransfer
            ? "Je betaalt met een bankoverschrijving. De rekeninggegevens staan in je bevestigingsmail en we sturen ze je ook via WhatsApp. Zodra het bedrag binnen is, gaat je pakket de deur uit."
            : paid === false
            ? "Je bestelling staat klaar, maar de betaling is nog niet bij ons binnen. Hieronder zie je de actuele stand."
            : order
              ? `Je betaling is binnen, ${order.firstName || "en alles staat genoteerd"}. Je krijgt de bevestiging per e-mail.`
              : "Je bestelling is bij ons binnen. Je krijgt een bevestiging per e-mail zodra alles rond is."
        }
      />

      <Section tone="bone">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-20">
          <div className="w-full lg:max-w-[640px]">
            {bankTransfer && order && (
              <div className="mb-8 border border-navy bg-ivory p-6">
                <p className="eyebrow mb-4">Zo rond je het af</p>
                <ol className="flex flex-col gap-3 text-[14.5px] leading-relaxed text-ink-soft">
                  <li>
                    <strong className="text-ink">1.</strong> Maak{" "}
                    <strong className="tabular text-ink">
                      {formatPrice(Number(order.total))}
                    </strong>{" "}
                    over naar de rekening in je bevestigingsmail, met{" "}
                    <strong className="tabular text-ink">
                      #{order.number}
                    </strong>{" "}
                    als omschrijving.
                  </li>
                  <li>
                    <strong className="text-ink">2.</strong> Liever de gegevens
                    via WhatsApp, of eerst even overleggen? Stuur ons een
                    bericht — je bestelnummer staat er al in.
                  </li>
                  <li>
                    <strong className="text-ink">3.</strong> Zodra het bedrag
                    binnen is verzenden we je pakket en krijg je de track &amp;
                    trace per mail en app.
                  </li>
                </ol>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill pill-navy mt-6"
                >
                  App ons over #{order.number}
                </a>
              </div>
            )}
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
                href={whatsappUrl}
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
