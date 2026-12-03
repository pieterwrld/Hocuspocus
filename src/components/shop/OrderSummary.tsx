import Image from "next/image";
import type { OrderView } from "@/lib/wooAdmin";

/**
 * WooCommerce's order statuses, said the way a customer would say them.
 * `tone` drives the dot, so the state is readable at a glance before a
 * word is read.
 */
const STATUS: Record<
  string,
  { label: string; note: string; tone: "wait" | "good" | "bad" }
> = {
  pending: {
    label: "Wacht op betaling",
    note: "We hebben je betaling nog niet binnen. Is er iets misgegaan, dan kun je gewoon opnieuw bestellen — deze bestelling vervalt dan vanzelf.",
    tone: "wait",
  },
  "on-hold": {
    label: "In afwachting",
    note: "Je bestelling staat klaar. Zodra we je betaling zien, gaan we voor je inpakken.",
    tone: "wait",
  },
  processing: {
    label: "Betaald, wordt ingepakt",
    note: "Je betaling is binnen. We pakken je bestelling in en je krijgt de track & trace per e-mail zodra het pakket onderweg is.",
    tone: "good",
  },
  completed: {
    label: "Verzonden",
    note: "Je pakket is onderweg. De track & trace staat in je e-mail.",
    tone: "good",
  },
  cancelled: {
    label: "Geannuleerd",
    note: "Deze bestelling is geannuleerd. Er is niets afgeschreven.",
    tone: "bad",
  },
  refunded: {
    label: "Terugbetaald",
    note: "Deze bestelling is terugbetaald.",
    tone: "bad",
  },
  failed: {
    label: "Betaling mislukt",
    note: "De betaling is niet gelukt. Er is niets van je rekening afgeschreven; je kunt het gewoon opnieuw proberen.",
    tone: "bad",
  },
};

const TONE_DOT: Record<"wait" | "good" | "bad", string> = {
  wait: "bg-camel",
  good: "bg-whatsapp",
  bad: "bg-ink-muted",
};

const euro = (value: string, currency: string) =>
  new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: currency || "EUR",
  }).format(Number(value || 0));

const dutchDate = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));

export function OrderSummary({ order }: { order: OrderView }) {
  const state =
    STATUS[order.status] ?? {
      label: order.status,
      note: "Neem even contact met ons op als je niet zeker weet wat dit betekent.",
      tone: "wait" as const,
    };

  return (
    <div className="w-full max-w-[640px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line-strong pb-4">
        <div>
          <p className="eyebrow">Bestelling</p>
          <p className="tabular mt-1 text-[22px] font-bold">#{order.number}</p>
        </div>
        <p className="text-[13px] text-ink-muted">{dutchDate(order.createdAt)}</p>
      </div>

      <div className="flex items-start gap-3 border-b border-line py-5">
        <span
          className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${TONE_DOT[state.tone]}`}
          aria-hidden
        />
        <div>
          <p className="caps text-[13px]">{state.label}</p>
          <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-ink-soft">
            {state.note}
          </p>
        </div>
      </div>

      <div className="border-b border-line">
        {order.lines.map((line, index) => (
          <div
            key={`${line.name}-${index}`}
            className="flex items-center gap-4 border-b border-line py-4 last:border-b-0"
          >
            {line.image && (
              <Image
                src={line.image}
                alt=""
                width={56}
                height={72}
                className="h-[72px] w-[56px] shrink-0 object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px]">{line.name}</p>
              <p className="mt-1 text-[13px] text-ink-muted">
                Aantal: {line.quantity}
              </p>
            </div>
            <p className="tabular shrink-0 text-[14px]">
              {euro(line.total, order.currency)}
            </p>
          </div>
        ))}
      </div>

      <dl className="pt-4 text-[14px]">
        {Number(order.discountTotal) > 0 && (
          <div className="flex justify-between py-1.5">
            <dt className="text-ink-soft">Korting</dt>
            <dd className="tabular text-forest">
              −{euro(order.discountTotal, order.currency)}
            </dd>
          </div>
        )}
        <div className="flex justify-between py-1.5">
          <dt className="text-ink-soft">Verzending</dt>
          <dd className="tabular">
            {Number(order.shippingTotal) === 0
              ? "Gratis"
              : euro(order.shippingTotal, order.currency)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-line-strong pt-3 mt-2">
          <dt className="caps text-[13px]">Totaal</dt>
          <dd className="tabular text-[17px] font-bold">
            {euro(order.total, order.currency)}
          </dd>
        </div>
        <div className="flex justify-between pt-3">
          <dt className="text-ink-soft">Betaald met</dt>
          <dd>{order.paymentTitle}</dd>
        </div>
      </dl>
    </div>
  );
}
