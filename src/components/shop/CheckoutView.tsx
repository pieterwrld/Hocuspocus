"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, useCart } from "@/lib/cart";
import { PaymentBadge } from "../PaymentBadge";
import { CheckIcon, ShieldIcon, TruckIcon } from "@/components/Icons";
import { AddressField, type PickedAddress } from "./AddressField";
import { siteConfig } from "@/data/site";

interface Totals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
}

interface ShippingRate {
  id: string;
  name: string;
  price: number;
  selected: boolean;
  description: string;
}

const METHODS = [
  {
    id: "nxt7_tikkie",
    label: "iDEAL",
    note: "Betaal direct via je eigen bank",
    mark: true,
  },
  {
    id: "bacs",
    label: "Bankoverschrijving",
    note: "Je krijgt de rekeninggegevens per mail en een bericht op WhatsApp; we verzenden zodra het bedrag binnen is",
    mark: false,
  },
];

const field =
  "h-12 w-full border border-line-strong bg-bone px-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-navy";

const label =
  "font-condensed mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-ink-soft";

export function CheckoutView() {
  const { lines, clear } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address1: "",
    address2: "",
    postcode: "",
    city: "",
    country: "NL",
    phone: "",
    note: "",
  });

  const [method, setMethod] = useState("nxt7_tikkie");
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState("");
  /** The delivery option the customer picked, "" until they do. */
  const [shippingRateId, setShippingRateId] = useState("");
  const [quoted, setQuoted] = useState<{
    key: string;
    totals: Totals;
    paymentMethods: string[] | null;
    shippingRates: ShippingRate[];
    /** The cart the shop already built for this quote. */
    cartToken: string | null;
  } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [couponError, setCouponError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const basket = lines.map((l) => ({
    slug: l.slug,
    size: l.size,
    quantity: l.quantity,
  }));

  /**
   * Asks WooCommerce what this basket actually costs. Shipping depends on
   * the address, so the quote is refreshed once a postcode is in — the
   * figures shown are always the shop's own, never a second set kept here.
   */
  /** Everything a quote depends on, so a stale answer is recognisable. */
  const quoteKey = JSON.stringify([
    basket,
    form.postcode,
    form.country,
    couponApplied,
    shippingRateId,
  ]);

  const quote = useCallback(async () => {
    if (lines.length === 0) return;
    const key = quoteKey;
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteOnly: true,
        lines: basket,
        postcode: form.postcode,
        country: form.country,
        coupon: couponApplied,
        shippingRateId,
      }),
    }).catch(() => null);

    const data = await res?.json().catch(() => null);

    // A refused quote has to be visible. Silently keeping the last
    // good totals on screen is how someone ends up pressing pay on a
    // basket the shop has already said it cannot fill.
    if (res && !res.ok) {
      setSkipped(data?.skipped ?? []);
      setError(data?.error ?? "De winkelwagen kon niet worden berekend.");
      return;
    }

    if (res?.ok && data?.totals) {
      setError(null);
      setQuoted({
        key,
        totals: data.totals,
        paymentMethods: data.paymentMethods ?? null,
        shippingRates: (data.shippingRates ?? []) as ShippingRate[],
        cartToken: (data.cartToken as string) ?? null,
      });
      setSkipped(data.skipped ?? []);
      setCouponError(data.couponError ?? null);
    }
    // basket is derived from lines, so quoteKey is the real dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, lines.length]);

  useEffect(() => {
    // Fetching the shop's own totals is exactly the "synchronise with an
    // external system" the rule is written for, and no state is touched
    // before that fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state lands after an await
    void quote();
  }, [quote]);

  const totals = quoted?.totals ?? null;
  const available = quoted?.paymentMethods ?? null;
  const shippingRates = quoted?.shippingRates ?? [];
  /**
   * Once the basket has earned free shipping there is nothing to decide:
   * nobody picks a paid option next to a free one, and offering it only
   * makes the page look like it wants something.
   */
  const freeRate = shippingRates.find((r) => r.price === 0);
  const shippingChoices = freeRate ? [freeRate] : shippingRates;
  /** What the shop says is chosen, which is what the totals reflect. */
  const activeRate =
    shippingRates.find((r) => r.id === shippingRateId)?.id ??
    shippingRates.find((r) => r.selected)?.id ??
    "";
  const quoting = quoted === null || quoted.key !== quoteKey;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (placing || lines.length === 0) return;
    setPlacing(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          paymentMethod: activeMethod,
          coupon: couponApplied,
          shippingRateId,
          lines: basket,
          // Only when it belongs to the quote on screen: a stale token
          // would be a cart that no longer matches what was shown.
          cartToken: quoted?.key === quoteKey ? quoted.cartToken : undefined,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "De bestelling kon niet worden geplaatst.");
        setSkipped(data?.skipped ?? []);
        setPlacing(false);
        return;
      }

      // The order exists on the shop now, so the basket here has done its
      // job. Clearing before leaving stops a refresh ordering twice.
      clear();

      if (data.redirectUrl) {
        // A hard navigation on purpose: this leaves our site for the
        // bank's own iDEAL page, which the router cannot do.
        // eslint-disable-next-line react-hooks/immutability
        window.location.href = data.redirectUrl as string;
        return;
      }

      router.push(`/bedankt?order=${data.orderId}`);
    } catch {
      setError("Geen verbinding. Probeer het zo nog eens.");
      setPlacing(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <p className="text-[15px] text-ink-soft">Je winkelwagen is leeg.</p>
        <Link href="/collectie" className="pill pill-navy">
          Verder winkelen
        </Link>
      </div>
    );
  }

  const shown = totals ?? {
    subtotal: lines.reduce((s, l) => s + l.price * l.quantity, 0),
    shipping: 0,
    discount: 0,
    total: lines.reduce((s, l) => s + l.price * l.quantity, 0),
  };

  /**
   * The shop decides what is on; this list only names and describes it.
   *
   * Bank transfer used to be hidden outside Belgium on the assumption
   * that every Dutch customer wants iDEAL. That assumption cost orders:
   * people who cannot or will not use iDEAL simply had no way to pay.
   * It now shows wherever WooCommerce offers it, which is all three
   * countries this checkout ships to.
   */
  const methods = METHODS.filter((m) => !available || available.includes(m.id));

  // Keep the choice valid when the country changes the list under it.
  const methodAllowed = methods.some((m) => m.id === method);
  const activeMethod = methodAllowed ? method : methods[0]?.id ?? method;

  return (
    <form
      onSubmit={submit}
      className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16"
    >
      {/* ---- Discount code ----
          At the very top, across both columns. In the summary it sat
          below the form on a phone, so the one thing people arrive
          holding was the last thing they could reach.

          The shop decides whether a code is valid; this only sends it
          along and shows what came back. */}
      <div className="border border-line bg-ivory px-4 py-3.5 lg:col-span-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <span className="font-condensed shrink-0 text-[12px] font-bold uppercase tracking-[0.16em]">
            Kortingscode
          </span>
          <div className="flex min-w-[240px] flex-1 gap-2">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Vul je code in"
              aria-label="Kortingscode"
              className="h-11 min-w-0 flex-1 border border-line-strong bg-bone px-3 text-[13.5px] uppercase outline-none transition-colors duration-300 focus:border-navy"
            />
            <button
              type="button"
              onClick={() => setCouponApplied(coupon.trim())}
              disabled={!coupon.trim() || coupon.trim() === couponApplied}
              className="font-condensed shrink-0 border border-navy px-5 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors duration-300 hover:bg-navy hover:text-ink-invert disabled:cursor-not-allowed disabled:opacity-40"
            >
              Toepassen
            </button>
          </div>
          {couponError && (
            <p className="w-full text-[12.5px] text-clay">{couponError}</p>
          )}
          {couponApplied && !couponError && shown.discount > 0 && (
            <p className="w-full text-[12.5px] text-forest">
              Code {couponApplied} toegepast.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <section>
          <h2 className="h-display mb-5 text-[22px]">Je gegevens</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className={label}>Voornaam *</span>
              <input
                required
                value={form.firstName}
                onChange={(e) => set("firstName")(e.target.value)}
                autoComplete="given-name"
                className={field}
              />
            </label>
            <label>
              <span className={label}>Achternaam *</span>
              <input
                required
                value={form.lastName}
                onChange={(e) => set("lastName")(e.target.value)}
                autoComplete="family-name"
                className={field}
              />
            </label>

            <label className="sm:col-span-2">
              <span className={label}>Land *</span>
              <select
                value={form.country}
                onChange={(e) => set("country")(e.target.value)}
                onBlur={() => void quote()}
                className={`${field} cursor-pointer`}
              >
                <option value="NL">Nederland</option>
                <option value="BE">België</option>
                <option value="DE">Duitsland</option>
              </select>
            </label>

            <div className="sm:col-span-2">
              <label htmlFor="adres" className={label}>
                Straat en huisnummer *
              </label>
              <AddressField
                id="adres"
                value={form.address1}
                onChange={set("address1")}
                onPick={(a: PickedAddress) =>
                  setForm((f) => ({
                    ...f,
                    postcode: a.postcode || f.postcode,
                    city: a.city || f.city,
                  }))
                }
                enabled={form.country === "NL"}
                className={field}
              />
            </div>

            <label className="sm:col-span-2">
              <span className={label}>Toevoeging (optioneel)</span>
              <input
                value={form.address2}
                onChange={(e) => set("address2")(e.target.value)}
                autoComplete="address-line2"
                className={field}
              />
            </label>

            <label>
              <span className={label}>Postcode *</span>
              <input
                required
                value={form.postcode}
                onChange={(e) => set("postcode")(e.target.value)}
                onBlur={() => void quote()}
                autoComplete="postal-code"
                className={field}
              />
            </label>
            <label>
              <span className={label}>Plaats *</span>
              <input
                required
                value={form.city}
                onChange={(e) => set("city")(e.target.value)}
                autoComplete="address-level2"
                className={field}
              />
            </label>

            <label>
              <span className={label}>Telefoonnummer *</span>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => set("phone")(e.target.value)}
                autoComplete="tel"
                className={field}
                placeholder="06 12345678"
              />
            </label>
            <label>
              <span className={label}>E-mailadres *</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email")(e.target.value)}
                autoComplete="email"
                className={field}
                placeholder="jouw@email.nl"
              />
            </label>
          </div>
        </section>

        <section>
          <h2 className="h-display mb-5 text-[22px]">Betaalmethode</h2>
          <div className="flex flex-col gap-2">
            {methods.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 border p-4 transition-colors duration-300 ${
                  activeMethod === m.id
                    ? "border-navy bg-ivory"
                    : "border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={m.id}
                  checked={activeMethod === m.id}
                  onChange={() => setMethod(m.id)}
                  className="shrink-0"
                />

                {m.mark && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={siteConfig.idealMark}
                    alt=""
                    className="h-7 w-auto shrink-0 object-contain"
                  />
                )}

                <span className="min-w-0">
                  <span className="font-condensed block text-[14px] font-bold uppercase tracking-[0.12em]">
                    {m.label}
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">
                    {m.note}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <label>
          <span className={label}>Opmerking bij je bestelling (optioneel)</span>
          <textarea
            value={form.note}
            onChange={(e) => set("note")(e.target.value)}
            rows={3}
            className="w-full border border-line-strong bg-bone p-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-navy"
          />
        </label>
      </div>

      {/* ---- Summary ---- */}
      <aside className="lg:sticky lg:top-[calc(var(--hdr-stack)+24px)] lg:self-start">
        <div className="border border-line bg-ivory p-5">
          <h2 className="h-display mb-4 text-[18px]">Je bestelling</h2>

          {/* Deliberately small. It is a reminder of what is being paid
              for, not the cart page over again. */}
          <ul className="flex flex-col gap-2.5">
            {lines.map((line) => (
              <li
                key={`${line.id}-${line.size}`}
                className="flex items-center gap-2.5"
              >
                <span className="relative block h-12 w-10 shrink-0 overflow-hidden bg-sand">
                  {line.image && (
                    <Image
                      src={line.image}
                      alt=""
                      fill
                      sizes="40px"
                      unoptimized
                      className="object-cover"
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-condensed block truncate text-[11.5px] font-bold uppercase leading-tight">
                    {line.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink-muted">
                    {line.size ? `Maat ${line.size} · ` : ""}
                    {line.quantity}x
                  </span>
                </span>
                <span className="price shrink-0 text-[12.5px]">
                  {formatPrice(line.price * line.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 flex flex-col gap-2 border-t border-line pt-5 text-[13.5px]">
            <div className="flex justify-between">
              <dt>Subtotaal</dt>
              <dd className="price">{formatPrice(shown.subtotal)}</dd>
            </div>
            {shown.discount > 0 && (
              <div className="flex justify-between text-forest">
                <dt>Korting</dt>
                <dd className="price">− {formatPrice(shown.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Verzending</dt>
              <dd className="price">
                {shown.shipping > 0 ? formatPrice(shown.shipping) : "Gratis"}
              </dd>
            </div>

            {/* The options WooCommerce rated for this address. Until one
                was chosen it quietly billed whichever came first, so a
                cart that had earned free shipping paid anyway. */}
            {shippingChoices.length > 1 && (
              <fieldset className="mt-1 border-t border-line pt-3">
                <legend className="font-condensed mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Bezorging
                </legend>
                <div className="flex flex-col gap-1.5">
                  {shippingChoices.map((rate) => (
                    <label
                      key={rate.id}
                      className={`flex cursor-pointer items-center gap-2.5 border px-2.5 py-2 transition-colors ${
                        activeRate === rate.id
                          ? "border-navy bg-bone"
                          : "border-line hover:border-line-strong"
                      }`}
                    >
                      <input
                        type="radio"
                        name="verzending"
                        value={rate.id}
                        checked={activeRate === rate.id}
                        onChange={() => setShippingRateId(rate.id)}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className="min-w-0 flex-1 truncate text-[12.5px]">
                        {rate.name}
                      </span>
                      <span className="price shrink-0 text-[12.5px]">
                        {rate.price > 0 ? formatPrice(rate.price) : "Gratis"}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="mt-2 flex justify-between border-t border-line pt-3">
              <dt className="font-condensed text-[15px] font-bold uppercase tracking-[0.12em]">
                Totaal
              </dt>
              <dd className="price text-[20px] font-bold">
                {formatPrice(shown.total)}
              </dd>
            </div>
          </dl>

          <p className="mt-2 text-[11.5px] text-ink-muted">
            {quoting
              ? "Bedragen worden bijgewerkt…"
              : "Bedragen komen rechtstreeks uit de winkel."}
          </p>

          <button
            type="submit"
            disabled={placing}
            className="btn-block mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="relative z-[2]">
              {placing ? "Bezig…" : "Bestelling plaatsen"}
            </span>
          </button>

          {error && (
            <p role="alert" className="mt-3 text-[13px] text-clay">
              {error}
            </p>
          )}

          {skipped.length > 0 && (
            <p className="mt-2 text-[12.5px] text-ink-soft">
              Niet meegenomen: {skipped.join(", ")}.
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5">
            <span className="flex items-center gap-2 text-[12.5px] text-ink-soft">
              <ShieldIcon className="h-4 w-4 shrink-0 text-camel" />
              Veilig betalen met iDEAL
            </span>
            <span className="flex items-center gap-2 text-[12.5px] text-ink-soft">
              <TruckIcon className="h-4 w-4 shrink-0 text-camel" />
              Binnen 2 werkdagen in huis
            </span>
            <span className="flex items-center gap-2 text-[12.5px] text-ink-soft">
              <CheckIcon className="h-4 w-4 shrink-0 text-camel" />
              14 dagen omruilgarantie
            </span>
          </div>

          <div className="mt-5">
            <PaymentBadge variant="inline" />
          </div>
        </div>
      </aside>
    </form>
  );
}
