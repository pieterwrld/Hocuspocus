"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { products } from "@/data/products";
import { siteConfig } from "@/data/site";
import { formatPrice, useCart } from "@/lib/cart";
import { DealMeter } from "./DealMeter";
import {
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TruckIcon,
} from "../Icons";

const EASE = [0.16, 1, 0.3, 1] as const;
const FREE_SHIPPING_FROM = 100;
const SHIPPING_COST = 5.95;

/** Long enough for the localStorage restore to settle, far shorter than any real click. */
const PRIME_DELAY_MS = 250;

interface CartDrawerValue {
  open: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartDrawerContext = createContext<CartDrawerValue | null>(null);

export function CartDrawerProvider({ children }: { children: React.ReactNode }) {
  const { count } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const prevCount = useRef(0);
  const primed = useRef(false);

  // The basket is restored from localStorage in an effect on CartProvider,
  // which runs after this component's effects. Priming on a macrotask lets
  // that restore land first, so a saved basket never springs the drawer open.
  useEffect(() => {
    const id = window.setTimeout(() => {
      primed.current = true;
    }, PRIME_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const rose = count > prevCount.current;
    prevCount.current = count;
    if (!rose || !primed.current || pathname === "/cart") return;
    setOpen(true);
  }, [count, pathname]);

  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ open, openDrawer, closeDrawer }),
    [open, openDrawer, closeDrawer]
  );

  return (
    <CartDrawerContext.Provider value={value}>
      {children}
    </CartDrawerContext.Provider>
  );
}

export function useCartDrawer() {
  const ctx = useContext(CartDrawerContext);
  if (!ctx) throw new Error("useCartDrawer must be used inside CartDrawerProvider");
  return ctx;
}

export function CartDrawer() {
  const { open, closeDrawer } = useCartDrawer();
  const { lines, count, subtotal, total, deal, add, remove, setQuantity } =
    useCart();

  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists once the document is mounted
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
        return;
      }
      if (e.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 350);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(focusTimer);
    };
  }, [open, closeDrawer]);

  const remainingForShipping = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const hasFreeShipping = remainingForShipping === 0 && subtotal > 0;
  const shipping = hasFreeShipping ? 0 : subtotal > 0 ? SHIPPING_COST : 0;
  const grandTotal = total + shipping;

  const showUpsell =
    count > 0 && (deal.unitsToNextFree === 1 || deal.unitsToNextFree === 2);

  const upsells = useMemo(() => {
    const inBasket = new Set(lines.map((l) => l.id));
    return products
      .filter((p) => p.inStock && !inBasket.has(p.id))
      .sort(
        (a, b) =>
          (a.salePrice ?? a.regularPrice) - (b.salePrice ?? b.regularPrice)
      )
      .slice(0, 6);
  }, [lines]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[75] bg-navy-deep/45 backdrop-blur-[2px]"
          />

          <motion.div
            ref={panelRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Winkelwagen"
            className="fixed inset-y-0 right-0 z-[80] flex h-full w-full max-w-[420px] flex-col bg-ivory"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
              <h2 className="flex items-baseline gap-2 text-[12px] uppercase tracking-[0.24em]">
                Winkelwagen
                <span className="tabular text-[11px] text-ink-muted">
                  ({count})
                </span>
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Winkelwagen sluiten"
                className="-mr-2 flex h-10 w-10 items-center justify-center transition-colors hover:text-forest"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Trust row */}
              <div className="grid grid-cols-2 gap-px border-b border-line bg-[color:var(--color-line)]">
                <span className="flex items-center gap-2 bg-ivory px-4 py-3 text-[9.5px] uppercase tracking-[0.16em] text-ink-soft">
                  <TruckIcon className="h-4 w-4 shrink-0 text-forest" />
                  Binnen 2 werkdagen thuis
                </span>
                <span className="flex items-center gap-2 bg-ivory px-4 py-3 text-[9.5px] uppercase tracking-[0.16em] text-ink-soft">
                  <CheckIcon className="h-4 w-4 shrink-0 text-forest" />
                  10.000+ tevreden klanten
                </span>
              </div>

              {count === 0 ? (
                <div className="px-5 py-14 text-center">
                  <p className="h-display mb-3 text-[22px]">
                    Je winkelwagen is leeg.
                  </p>
                  <p className="mx-auto mb-7 max-w-[32ch] text-[14px] text-ink-soft">
                    Bekijk de collectie en voeg je favorieten toe, vier
                    artikelen, betaal er maar drie.
                  </p>
                  <Link
                    href="/collectie"
                    onClick={closeDrawer}
                    className="pill pill-navy"
                  >
                    Shop de collectie
                  </Link>
                </div>
              ) : (
                <>
                  {/* Free shipping progress */}
                  <div className="border-b border-line px-5 py-4">
                    <div className="mb-2 flex items-baseline justify-between gap-3">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                        Gratis verzending
                      </span>
                      {hasFreeShipping ? (
                        <span className="text-[11px] font-medium text-forest">
                          Je hebt gratis verzending!
                        </span>
                      ) : (
                        <span className="tabular text-[11px] text-ink-soft">
                          Nog {formatPrice(remainingForShipping)}
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 w-full overflow-hidden bg-linen">
                      <motion.div
                        initial={false}
                        animate={{
                          width: `${Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)}%`,
                        }}
                        transition={{ duration: 0.7, ease: EASE }}
                        className={`h-full ${hasFreeShipping ? "bg-forest" : "bg-navy"}`}
                      />
                    </div>
                  </div>

                  {/* 4=3 deal */}
                  <div className="border-b border-line bg-camel-pale/50 px-5 py-4">
                    <p className="eyebrow mb-3 text-ink-soft">
                      4 Halen = 3 Betalen
                    </p>
                    <DealMeter variant="inline" showLabel={false} />
                    <p className="mt-2.5 text-[11.5px] leading-snug text-ink-soft">
                      {deal.freeUnits > 0 ? (
                        <span className="text-forest">
                          Je 4e artikel is gratis, je bespaart{" "}
                          {formatPrice(deal.dealSavings)}.
                        </span>
                      ) : (
                        <>
                          Nog{" "}
                          <strong className="font-semibold">
                            {deal.unitsToNextFree}{" "}
                            {deal.unitsToNextFree === 1 ? "artikel" : "artikelen"}
                          </strong>{" "}
                          tot je 4e gratis.
                        </>
                      )}
                    </p>
                  </div>

                  {/* Line items */}
                  <ul className="px-5">
                    <AnimatePresence initial={false}>
                      {lines.map((line) => (
                        <motion.li
                          key={`${line.id}-${line.size}`}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.4, ease: EASE }}
                          className="overflow-hidden border-b border-line last:border-b-0"
                        >
                          <div className="flex gap-3.5 py-4">
                            <Link
                              href={`/product/${line.slug}`}
                              onClick={closeDrawer}
                              className="relative h-[90px] w-[72px] shrink-0 overflow-hidden bg-sand"
                            >
                              <Image
                                src={line.image}
                                alt=""
                                fill
                                sizes="72px"
                                unoptimized
                                className="object-cover"
                              />
                            </Link>

                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="text-[9px] uppercase tracking-[0.22em] text-ink-muted">
                                {line.brand}
                              </p>
                              <Link
                                href={`/product/${line.slug}`}
                                onClick={closeDrawer}
                                className="mt-0.5 line-clamp-2 text-[11.5px] uppercase leading-snug tracking-[0.12em] hover:text-forest"
                              >
                                {line.name}
                              </Link>
                              <p className="mt-1 text-[11px] text-ink-muted">
                                Maat {line.size}
                              </p>

                              <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                                <div className="flex items-center border border-line-strong">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuantity(
                                        line.id,
                                        line.size,
                                        line.quantity - 1
                                      )
                                    }
                                    aria-label="Aantal verlagen"
                                    className="flex h-7 w-7 items-center justify-center transition-colors hover:bg-navy hover:text-ink-invert"
                                  >
                                    <MinusIcon className="h-3 w-3" />
                                  </button>
                                  <span className="tabular w-7 text-center text-[12px]">
                                    {line.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuantity(
                                        line.id,
                                        line.size,
                                        line.quantity + 1
                                      )
                                    }
                                    aria-label="Aantal verhogen"
                                    className="flex h-7 w-7 items-center justify-center transition-colors hover:bg-navy hover:text-ink-invert"
                                  >
                                    <PlusIcon className="h-3 w-3" />
                                  </button>
                                </div>

                                <span className="tabular text-[13px] font-medium">
                                  {formatPrice(line.price * line.quantity)}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => remove(line.id, line.size)}
                              aria-label={`${line.name} verwijderen`}
                              className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center self-start text-ink-muted transition-colors hover:text-clay"
                            >
                              <CloseIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  {/* Upsell, only while a free item is within reach */}
                  {showUpsell && upsells.length > 0 && (
                    <div className="border-t border-line px-5 py-5">
                      <p className="eyebrow mb-1">Maak je deal compleet</p>
                      <p className="mb-4 text-[12px] text-ink-soft">
                        Nog {deal.unitsToNextFree}{" "}
                        {deal.unitsToNextFree === 1 ? "artikel" : "artikelen"} en je
                        4e is gratis.
                      </p>
                      <ul className="hide-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
                        {upsells.map((product) => (
                          <li key={product.id} className="w-[104px] shrink-0">
                            <Link
                              href={`/product/${product.slug}`}
                              onClick={closeDrawer}
                              className="relative block aspect-square overflow-hidden bg-sand"
                            >
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="104px"
                                unoptimized
                                className="object-cover"
                              />
                            </Link>
                            <div className="mt-1.5 flex items-center justify-between gap-1">
                              <span className="tabular text-[11.5px]">
                                {formatPrice(
                                  product.salePrice ?? product.regularPrice
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => add(product, product.sizes[0])}
                                aria-label={`${product.name} toevoegen`}
                                className="flex h-6 w-6 items-center justify-center border border-line-strong transition-colors hover:bg-navy hover:text-ink-invert"
                              >
                                <PlusIcon className="h-3 w-3" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            {count > 0 && (
              <div className="shrink-0 border-t border-line bg-ivory px-5 py-4">
                <dl className="mb-4 flex flex-col gap-1.5 text-[13px]">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Subtotaal</dt>
                    <dd className="tabular">{formatPrice(subtotal)}</dd>
                  </div>
                  {deal.dealSavings > 0 && (
                    <div className="flex justify-between text-forest">
                      <dt>4 = 3 korting</dt>
                      <dd className="tabular">
                        −{formatPrice(deal.dealSavings)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Verzending</dt>
                    <dd className={`tabular ${hasFreeShipping ? "text-forest" : ""}`}>
                      {hasFreeShipping ? "Gratis" : formatPrice(SHIPPING_COST)}
                    </dd>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
                    <dt className="text-[11px] uppercase tracking-[0.22em]">
                      Totaal
                    </dt>
                    <dd className="tabular text-[18px] font-medium">
                      {formatPrice(grandTotal)}
                    </dd>
                  </div>
                </dl>

                <Link
                  href="/cart"
                  onClick={closeDrawer}
                  className="pill pill-navy w-full"
                >
                  Afrekenen
                </Link>

                <Link
                  href="/cart"
                  onClick={closeDrawer}
                  className="mt-3 block text-center text-[10px] uppercase tracking-[0.22em] text-ink-soft underline-offset-4 hover:underline"
                >
                  Bekijk winkelwagen
                </Link>

                <div className="mt-4 flex flex-col items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- transparent payment strip, served as-is */}
                  <img
                    src={siteConfig.paymentIcons}
                    alt="Betaalmethoden: iDEAL, Visa, Mastercard, PayPal"
                    height={20}
                    className="h-5 w-auto opacity-80"
                  />
                  <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    <ShieldIcon className="h-3.5 w-3.5" />
                    Veilig betalen met iDEAL
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
