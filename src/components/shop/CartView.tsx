"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { dealConfig } from "@/data/products";
import { PaymentBadge } from "../PaymentBadge";
import { formatPrice, useCart } from "@/lib/cart";
import { startCheckout } from "@/lib/checkout";
import {
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TruckIcon,
} from "@/components/Icons";

const FREE_SHIPPING_FROM = 100;
const SHIPPING_COST = 5.95;
const COUPON_CODE = "HOOD20";

export function CartView() {
  const { lines, deal, subtotal, total, remove, setQuantity } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);

  /**
   * Hands the basket to the shop's own checkout, where iDEAL lives. The
   * button stays disabled while that happens, because a second click would
   * add every line to Woo's cart twice.
   */
  const goToCheckout = async () => {
    if (checkingOut || lines.length === 0) return;
    setCheckingOut(true);
    setCheckoutError(null);
    setSkipped([]);

    const result = await startCheckout(
      lines.map((l) => ({
        slug: l.slug,
        size: l.size,
        quantity: l.quantity,
        name: l.name,
      }))
    );

    if (!result.ok) {
      setCheckoutError(result.message ?? "Afrekenen lukte niet.");
      setSkipped(result.skipped ?? []);
      setCheckingOut(false);
      return;
    }

    // On success the browser is already leaving for the shop's checkout,
    // so the button deliberately stays disabled.
    if (result.skipped?.length) setSkipped(result.skipped);
  };
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const couponDiscount = applied ? total * 0.2 : 0;
  const afterDiscount = total - couponDiscount;
  const shipping = afterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
  const grandTotal = afterDiscount + shipping;

  const { buyQuantity } = dealConfig;
  // Slots show progress through the current block of four.
  const inBlock =
    deal.units === 0
      ? 0
      : deal.units % buyQuantity === 0
        ? buyQuantity
        : deal.units % buyQuantity;
  const blockComplete = inBlock === buyQuantity;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === COUPON_CODE) {
      setApplied(true);
      setCouponError(null);
    } else {
      setApplied(false);
      setCouponError("Deze code is niet geldig.");
    }
  };

  if (lines.length === 0) {
    return (
      <div
        className="mx-auto w-full max-w-[1600px] pb-24 pt-16"
        style={{ paddingInline: "var(--gut)" }}
      >
        <div className="border border-line bg-ivory px-6 py-24 text-center">
          <p className="eyebrow">Winkelwagen</p>
          <h1 className="h-display mt-4 text-[clamp(28px,4vw,44px)]">
            Je winkelwagen is leeg
          </h1>
          <p className="mx-auto mt-5 max-w-[44ch] text-[15px] text-ink-soft">
            Nog niets gevonden? Bekijk de collectie, met 4 halen = 3 betalen is
            het vierde artikel gratis.
          </p>
          <Link href="/collectie" className="pill pill-navy mt-9">
            Verder winkelen
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto w-full max-w-[1600px] pb-24 pt-12"
      style={{ paddingInline: "var(--gut)" }}
    >
      <p className="eyebrow">Winkelwagen</p>
      <h1 className="h-display mt-3 text-[clamp(28px,4vw,48px)]">
        Jouw selectie
      </h1>

      {/* 4 = 3 progress */}
      <div className="mt-10 border border-camel bg-camel-pale px-5 py-6 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[12px] uppercase tracking-[0.22em] text-ink">
            {buyQuantity} halen = {dealConfig.payQuantity} betalen
          </p>
          <p
            aria-live="polite"
            className={`text-[12px] uppercase tracking-[0.18em] ${
              blockComplete ? "text-forest" : "text-ink-soft"
            }`}
          >
            {blockComplete
              ? "Je 4e artikel is gratis"
              : `Nog ${deal.unitsToNextFree} ${
                  deal.unitsToNextFree === 1 ? "artikel" : "artikelen"
                } tot je 4e gratis is`}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
          {Array.from({ length: buyQuantity }).map((_, i) => {
            const filled = i < inBlock;
            const isFreeSlot = i === buyQuantity - 1;
            const unlocked = isFreeSlot && blockComplete;
            return (
              <motion.div
                key={i}
                animate={unlocked ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex h-12 items-center justify-center overflow-hidden border text-[10px] uppercase tracking-[0.2em] transition-colors duration-500 sm:h-14 ${
                  unlocked
                    ? "border-camel bg-camel text-ink-invert"
                    : filled
                      ? "border-navy bg-navy text-ink-invert"
                      : "border-line-strong bg-ivory/60 text-ink-muted"
                }`}
              >
                {unlocked && (
                  <span className="deal-shimmer absolute inset-0" aria-hidden="true" />
                )}
                <span className="relative">
                  {unlocked ? "Gratis" : filled ? <CheckIcon className="h-4 w-4" /> : i + 1}
                </span>
              </motion.div>
            );
          })}
        </div>

        {deal.dealSavings > 0 && (
          <p className="mt-4 text-[13px] text-forest">
            Je bespaart {formatPrice(deal.dealSavings)} met deze actie.
          </p>
        )}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        {/* Lines */}
        <ul className="border-t border-line">
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <motion.li
                key={`${line.id}-${line.size}`}
                layout
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-4 overflow-hidden border-b border-line py-6 sm:gap-6"
              >
                <Link
                  href={`/product/${line.slug}`}
                  className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-sand sm:w-28"
                >
                  <Image
                    src={line.image}
                    alt={line.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                    unoptimized
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-ink-muted">
                    {line.brand}
                  </p>
                  <h2 className="mt-1.5 text-[11.5px] uppercase leading-snug tracking-[0.18em]">
                    <Link href={`/product/${line.slug}`} className="hover:text-forest">
                      {line.name}
                    </Link>
                  </h2>
                  <p className="mt-1.5 text-[12px] text-ink-soft">
                    Maat <span className="tabular">{line.size}</span>
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex items-center border border-line-strong">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(line.id, line.size, line.quantity - 1)
                        }
                        aria-label={`Minder ${line.name}`}
                        className="px-3 py-2.5 transition-colors duration-300 hover:text-forest"
                      >
                        <MinusIcon className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular w-8 text-center text-[13px]">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(line.id, line.size, line.quantity + 1)
                        }
                        aria-label={`Meer ${line.name}`}
                        className="px-3 py-2.5 transition-colors duration-300 hover:text-forest"
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="tabular text-[14px] font-medium">
                        {formatPrice(line.price * line.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(line.id, line.size)}
                        aria-label={`${line.name} verwijderen`}
                        className="p-1 text-ink-muted transition-colors duration-300 hover:text-clay"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[calc(var(--hdr-stack)+24px)] lg:self-start">
          <div className="border border-line bg-ivory px-6 py-7">
            <h2 className="eyebrow mb-6">Overzicht</h2>

            <dl className="flex flex-col gap-3 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotaal</dt>
                <dd className="tabular">{formatPrice(subtotal)}</dd>
              </div>

              {deal.dealSavings > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>4 = 3 korting</dt>
                  <dd className="tabular">−{formatPrice(deal.dealSavings)}</dd>
                </div>
              )}

              {applied && (
                <div className="flex justify-between text-forest">
                  <dt>Code {COUPON_CODE}</dt>
                  <dd className="tabular">−{formatPrice(couponDiscount)}</dd>
                </div>
              )}

              <div className="flex justify-between">
                <dt className="text-ink-soft">Verzending</dt>
                <dd className="tabular">
                  {shipping === 0 ? "Gratis" : formatPrice(shipping)}
                </dd>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-line pt-4">
                <dt className="text-[12px] uppercase tracking-[0.22em]">
                  Totaal
                </dt>
                <dd className="tabular text-[22px] font-medium">
                  {formatPrice(grandTotal)}
                </dd>
              </div>
            </dl>

            {shipping > 0 && (
              <p className="mt-4 text-[12.5px] text-ink-soft">
                Nog {formatPrice(FREE_SHIPPING_FROM - afterDiscount)} tot gratis
                verzending.
              </p>
            )}

            <button
              type="button"
              onClick={goToCheckout}
              disabled={checkingOut || lines.length === 0}
              className="btn-block mt-7 w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-[2]">
                {checkingOut ? "Bezig…" : "Afrekenen"}
              </span>
            </button>

            {checkoutError && (
              <p role="alert" className="mt-3 text-[13px] text-clay">
                {checkoutError}
              </p>
            )}

            {skipped.length > 0 && (
              <p className="mt-2 text-[12.5px] text-ink-soft">
                Niet meegenomen: {skipped.join(", ")}.
              </p>
            )}

            <Link
              href="/collectie"
              className="nav-link mx-auto mt-5 block w-fit text-[10.5px] uppercase tracking-[0.22em] text-ink-muted"
            >
              Verder winkelen
            </Link>

            {/* Coupon */}
            <div className="mt-7 border-t border-line pt-6">
              <label
                htmlFor="coupon"
                className="eyebrow mb-3 block"
              >
                Kortingscode
              </label>
              <div className="flex">
                <input
                  id="coupon"
                  value={coupon}
                  onChange={(e) => {
                    setCoupon(e.target.value);
                    setCouponError(null);
                  }}
                  placeholder="Bijv. HOOD20"
                  className="min-w-0 flex-1 border border-line-strong bg-transparent px-3 py-3 text-[13px] uppercase tracking-[0.1em] outline-none focus-visible:border-navy"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="border border-l-0 border-line-strong px-4 text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-ink-invert"
                >
                  Pas toe
                </button>
              </div>
              {couponError && (
                <p className="mt-2 text-[12.5px] text-clay">{couponError}</p>
              )}
              {applied && (
                <p className="mt-2 flex items-center gap-2 text-[12.5px] text-forest">
                  <CheckIcon className="h-3.5 w-3.5" />
                  Code toegepast, 20% korting.
                </p>
              )}
            </div>

            <ul className="mt-7 flex flex-col gap-2.5 border-t border-line pt-6">
              <li className="flex items-center gap-2.5 text-[12.5px] text-ink-soft">
                <TruckIcon className="h-4 w-4 shrink-0 text-forest" />
                Binnen 2 werkdagen thuis
              </li>
              <li className="flex items-center gap-2.5 text-[12.5px] text-ink-soft">
                <ShieldIcon className="h-4 w-4 shrink-0 text-forest" />
                Veilig betalen met iDEAL
              </li>
            </ul>

            <PaymentBadge className="mt-6" />
          </div>
        </aside>
      </div>
    </div>
  );
}
