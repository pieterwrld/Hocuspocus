"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion } from "framer-motion";
import { Section } from "@/components/Section";
import { ArrowDiagonal, PlusIcon } from "@/components/Icons";
import { DealMeter } from "@/components/cart/DealMeter";
import { getSaleProducts, type Product } from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The 4=3 showcase. The meter is wired to the live basket, so adding one of
 * the sample items here fills it in place and fires the celebration.
 */
export function DealSection() {
  const picks = getSaleProducts().slice(0, 4);

  return (
    <Section tone="navy" large>
      <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div>
          <p className="eyebrow mb-6 text-camel-soft">December deal</p>

          {/* The equation: 4 halen, 3 betalen */}
          <div className="flex items-end gap-5 md:gap-8">
            <Numeral value="4" label="halen" delay={0} />
            <motion.span
              initial={{ opacity: 0, rotate: -40, scale: 0.6 }}
              whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
              className="h-display pb-5 text-[clamp(36px,6vw,72px)] text-camel"
            >
              =
            </motion.span>
            <Numeral value="3" label="betalen" delay={0.4} accent />
          </div>

          <p className="mt-8 max-w-[44ch] text-[15px] leading-relaxed text-ink-invert/75">
            Koop vier artikelen en betaal er maar drie. Het goedkoopste artikel
            gaat er automatisch gratis af — geen code nodig, geldig op de hele
            collectie.
          </p>

          <div className="mt-9 max-w-[420px]">
            <DealMeter invert />
          </div>

          <Link href="/collectie" className="pill pill-light mt-9">
            Shop de collectie
            <ArrowDiagonal className="h-2 w-2" />
          </Link>
        </div>

        {/* Four live items — adding one fills the meter on the left */}
        <div>
          <p className="eyebrow mb-5 text-ink-invert/55">
            Probeer het — leg deze vier in je mandje
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {picks.map((product, i) => (
              <DealPick key={product.id} product={product} index={i} />
            ))}
          </div>
          <p className="mt-5 text-[12px] text-ink-invert/55">
            Het vierde artikel wordt bij het afrekenen automatisch van je totaal
            gehaald.
          </p>
        </div>
      </div>
    </Section>
  );
}

function Numeral({
  value,
  label,
  delay,
  accent,
}: {
  value: string;
  label: string;
  delay: number;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1, delay, ease: EASE }}
      className="flex flex-col items-start"
    >
      <span
        className={`h-display text-[clamp(72px,13vw,160px)] leading-[0.8] ${
          accent ? "text-camel" : "text-ink-invert"
        }`}
      >
        {value}
      </span>
      <span className="mt-3 text-[10px] uppercase tracking-[0.3em] text-ink-invert/55">
        {label}
      </span>
    </motion.div>
  );
}

function DealPick({ product, index }: { product: Product; index: number }) {
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);
  const isFreeOne = index === 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: EASE }}
      className="group relative"
    >
      <div
        ref={frameRef}
        className={`relative aspect-[4/5] overflow-hidden bg-navy-soft ${
          isFreeOne ? "ring-1 ring-camel" : ""
        }`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 18vw, 45vw"
          unoptimized
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
        />

        {isFreeOne && (
          <span className="absolute left-3 top-3 bg-camel px-2.5 py-1.5 text-[9.5px] uppercase tracking-[0.22em] text-navy-deep">
            Deze is gratis
          </span>
        )}

        <button
          type="button"
          onClick={() =>
            add(
              product,
              product.sizes[0],
              frameRef.current?.getBoundingClientRect() ?? null
            )
          }
          aria-label={`${product.name} toevoegen aan winkelwagen`}
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-ink-invert/92 py-3 text-[10px] uppercase tracking-[0.24em] text-navy transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] md:translate-y-full md:group-hover:translate-y-0"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          Toevoegen
        </button>
      </div>

      <div className="flex items-baseline justify-between gap-2 pt-3">
        <p className="truncate text-[10px] uppercase tracking-[0.2em] text-ink-invert/70">
          {product.brand}
        </p>
        <span className="tabular shrink-0 text-[12px] text-ink-invert">
          {formatPrice(product.salePrice ?? product.regularPrice)}
        </span>
      </div>
    </motion.div>
  );
}
