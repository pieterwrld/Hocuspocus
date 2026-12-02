"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Section } from "@/components/Section";
import { ArrowDiagonal, CheckIcon, PlusIcon } from "@/components/Icons";
import { DealMeter } from "@/components/cart/DealMeter";
import { getSaleProducts, type Product } from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Seven beats, one per interval tick. The demo holds on the final state for
 * two beats before looping so the saving stays readable.
 */
const BEATS = 7;
const BEAT_MS = 950;

const STEPS = [
  { numeral: "01", title: "Kies 4 artikelen" },
  { numeral: "02", title: "Leg ze in je mandje" },
  { numeral: "03", title: "Het goedkoopste is gratis" },
];

export function DealSection({ catalogue }: { catalogue?: Product[] }) {
  const picks = (
    catalogue
      ? catalogue.filter((p) => p.salePrice !== null && p.inStock)
      : getSaleProducts()
  ).slice(0, 4);
  const reduced = useReducedMotion();

  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => setBeat((b) => (b + 1) % BEATS), BEAT_MS);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  // Before the demo starts — and whenever motion is reduced — the section
  // rests on its finished state. The animation is an enhancement, so nothing
  // here is ever gated behind a viewport callback that might not fire.
  const step = reduced || !playing ? BEATS - 1 : beat;
  // The products and their prices are content, not choreography — they stay
  // on screen always, so a missed beat can never leave the section blank.
  const cardsIn = true;
  const pricesIn = true;
  const fourthOut = step >= 3;
  const gratisIn = step >= 4;
  const totalIn = step >= 5;

  const prices = picks.map((p) => p.salePrice ?? p.regularPrice);
  const fullTotal = prices.reduce((sum, p) => sum + p, 0);
  const cheapest = prices.length ? Math.min(...prices) : 0;
  /**
   * Which of the four is actually free.
   *
   * The offer gives away the cheapest item, but this demo stamped
   * "GRATIS" on the fourth card whatever it cost — so a 50 euro jacket
   * was shown as the free one next to two 30 euro shirts, which is not
   * the offer and reads as a mistake to anyone who looks.
   */
  const freeIndex = prices.length
    ? prices.indexOf(Math.min(...prices))
    : -1;

  return (
    <Section tone="navy" large>
      <motion.div onViewportEnter={() => setPlaying(true)} viewport={{ margin: "-80px" }}>
        {/* Header */}
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[46ch]">
            <p className="eyebrow mb-5 text-camel-soft">December deal</p>
            <h2 className="h-display text-[clamp(30px,5vw,60px)]">
              Vier halen, drie betalen
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-invert/75 md:text-[16px]">
              Leg vier artikelen in je mandje en het goedkoopste gaat er
              automatisch gratis af. Geen kortingscode nodig, geldig op de hele
              collectie.
            </p>
          </div>

          {/* The lockup, scaled down so the demo below carries the message */}
          <div className="flex shrink-0 items-end gap-4">
            <Lockup value="4" label="halen" />
            <span className="h-display pb-4 text-[clamp(26px,4vw,44px)] text-camel">
              =
            </span>
            <Lockup value="3" label="betalen" accent />
          </div>
        </div>

        {/* The demo: four thumbnails, the fourth drops out */}
        <div className="mt-14 border-t border-line-dark pt-10 md:mt-16">
          <p className="eyebrow mb-6 text-ink-invert/55">
            Probeer het, leg deze vier in je mandje
          </p>

          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {picks.map((product, i) => (
              <DemoCard
                key={product.id}
                product={product}
                index={i}
                visible={cardsIn}
                showPrice={pricesIn}
                isFree={i === freeIndex}
                lifted={i === freeIndex && fourthOut}
                stamped={i === freeIndex && gratisIn}
              />
            ))}
          </div>

          {/* The sum, resolving from four prices to three */}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line-dark pt-6">
            <span className="text-[10px] uppercase tracking-[0.26em] text-ink-invert/55">
              4 artikelen
            </span>

            <span
              className={`tabular text-[17px] transition-all duration-500 md:text-[20px] ${
                totalIn
                  ? "text-ink-invert/40 line-through"
                  : "text-ink-invert"
              }`}
            >
              {formatPrice(fullTotal)}
            </span>

            <motion.span
              animate={
                totalIn
                  ? { opacity: 1, scale: 1, x: 0 }
                  : { opacity: 0, scale: 0.9, x: -8 }
              }
              transition={{ duration: 0.6, ease: EASE }}
              className="tabular text-[22px] font-medium text-camel md:text-[28px]"
            >
              {formatPrice(fullTotal - cheapest)}
            </motion.span>

            <motion.span
              animate={totalIn ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="border border-camel/50 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-camel-soft"
            >
              Je bespaart {formatPrice(cheapest)}
            </motion.span>
          </div>
        </div>

        {/* How it works + the live meter */}
        <div className="mt-12 grid gap-10 border-t border-line-dark pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-5 text-ink-invert/55">Zo werkt het</p>
            <ol className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
              {STEPS.map((s, i) => (
                <li key={s.numeral} className="flex items-center gap-3">
                  <span className="tabular shrink-0 text-[11px] tracking-[0.24em] text-camel">
                    {s.numeral}
                  </span>
                  <span className="text-[12px] uppercase tracking-[0.14em] text-ink-invert">
                    {s.title}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span className="hidden h-px w-6 shrink-0 bg-line-dark sm:block" />
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-between gap-7">
            <div>
              <p className="eyebrow mb-4 text-ink-invert/55">Jouw voortgang</p>
              <DealMeter invert />
            </div>

            <Link href="/collectie" className="pill pill-light self-start">
              Shop de collectie
              <ArrowDiagonal className="h-2 w-2" />
            </Link>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}

function Lockup({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-col items-start">
      <span
        className={`h-display text-[clamp(52px,8vw,110px)] leading-[0.8] ${
          accent ? "text-camel" : "text-ink-invert"
        }`}
      >
        {value}
      </span>
      <span className="mt-2.5 text-[10px] uppercase tracking-[0.3em] text-ink-invert/55">
        {label}
      </span>
    </div>
  );
}

function DemoCard({
  product,
  index,
  visible,
  showPrice,
  isFree,
  lifted,
  stamped,
}: {
  product: Product;
  index: number;
  visible: boolean;
  showPrice: boolean;
  isFree: boolean;
  lifted: boolean;
  stamped: boolean;
}) {
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);
  const [added, setAdded] = useState(false);

  const price = product.salePrice ?? product.regularPrice;

  const handleAdd = () => {
    add(product, product.sizes[0], frameRef.current?.getBoundingClientRect() ?? null);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <motion.div
      animate={
        visible
          ? { opacity: 1, y: lifted ? -14 : 0, rotate: lifted ? -4 : 0 }
          : { opacity: 0, y: 20, rotate: 0 }
      }
      transition={{ duration: 0.7, delay: visible ? index * 0.1 : 0, ease: EASE }}
      className="group relative"
    >
      <div
        ref={frameRef}
        className={`relative aspect-square overflow-hidden bg-navy-soft transition-shadow duration-500 ${
          stamped ? "ring-2 ring-camel" : ""
        }`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 20vw, 24vw"
          unoptimized
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
        />

        <span className="tabular absolute left-1.5 top-1.5 bg-navy-deep/80 px-1.5 py-1 text-[10px] text-ink-invert/80 sm:left-2 sm:top-2">
          {index + 1}
        </span>

        {/* The GRATIS stamp flips in once the fourth item drops out */}
        <motion.span
          animate={
            stamped
              ? { opacity: 1, scale: 1, rotate: -8 }
              : { opacity: 0, scale: 0.6, rotate: -24 }
          }
          transition={{ duration: 0.5, ease: EASE }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="bg-camel px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-navy-deep sm:px-3 sm:py-1.5 sm:text-[11px]">
            Gratis
          </span>
        </motion.span>

        <button
          type="button"
          onClick={handleAdd}
          aria-label={`${product.name} toevoegen aan winkelwagen`}
          className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-1.5 bg-ink-invert/92 py-2 text-[10px] uppercase tracking-[0.2em] text-navy transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:py-2.5 sm:text-[10px] md:translate-y-full md:group-hover:translate-y-0"
        >
          {added ? (
            <CheckIcon className="h-3.5 w-3.5" />
          ) : (
            <>
              <PlusIcon className="h-3 w-3" />
              <span className="hidden sm:inline">Toevoegen</span>
            </>
          )}
        </button>
      </div>

      <motion.p
        animate={showPrice ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className={`tabular mt-2 text-[11px] sm:text-[12px] ${
          isFree && stamped
            ? "text-ink-invert/40 line-through"
            : "text-ink-invert/80"
        }`}
      >
        {formatPrice(price)}
      </motion.p>
    </motion.div>
  );
}
