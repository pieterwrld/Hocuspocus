"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Section } from "@/components/Section";
import { ArrowDiagonal, CheckIcon, ShieldIcon, TruckIcon } from "@/components/Icons";
import { bannerImages, products } from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";

const USPS = [
  "Gevuld met synthetisch dons",
  "Hoge kraag tegen wind",
  "Rits met knoopsluiting",
  "Regular fit",
];

const EASE = [0.16, 1, 0.3, 1] as const;

/** The weekly spotlight above the deals grid. */
export function DealOfTheWeek() {
  const product = products.find((p) => p.salePrice !== null) ?? products[0];
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);

  const [slide, setSlide] = useState(0);
  const [size, setSize] = useState(product.sizes[0] ?? "One Size");
  const [added, setAdded] = useState(false);

  const gallery = Array.from(
    new Set([product.image, ...product.gallery, ...bannerImages])
  ).slice(0, 4);

  const price = product.salePrice ?? product.regularPrice;
  const saved = product.regularPrice - price;

  const handleAdd = () => {
    add(product, size, frameRef.current?.getBoundingClientRect() ?? null);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <Section tone="sand" large>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <div className="relative">
          <div
            ref={frameRef}
            className="relative aspect-[4/5] overflow-hidden bg-linen"
          >
            <AnimatePresence mode="sync">
              <motion.div
                key={slide}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <Image
                  src={gallery[slide]}
                  alt={`${product.name} — afbeelding ${slide + 1}`}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                  unoptimized
                />
              </motion.div>
            </AnimatePresence>

            <span className="absolute left-4 top-4 z-10 bg-navy px-3 py-2 text-[9.5px] uppercase tracking-[0.26em] text-ink-invert">
              Deal van de week
            </span>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            {gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setSlide(i)}
                aria-label={`Toon afbeelding ${i + 1}`}
                aria-current={i === slide}
                className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                  i === slide ? "bg-navy" : "bg-line-strong hover:bg-ink-muted"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow mb-4">Black Friday deal van de week</p>

          <h2 className="h-display text-[clamp(28px,4vw,46px)]">
            {product.name}
          </h2>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            {product.salePrice !== null && (
              <span className="tabular text-[16px] text-ink-muted line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
            <span className="tabular text-[28px] font-medium text-ink">
              {formatPrice(price)}
            </span>
            {saved > 0 && (
              <span className="tabular text-[12px] uppercase tracking-[0.2em] text-clay">
                Je bespaart {formatPrice(saved)}
              </span>
            )}
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {USPS.map((usp) => (
              <li
                key={usp}
                className="flex items-start gap-2.5 text-[14px] text-ink-soft"
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                {usp}
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <p className="eyebrow mb-3">Kies je maat</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === size}
                  onClick={() => setSize(s)}
                  className={`min-w-12 border px-3.5 py-2.5 text-[11.5px] uppercase tracking-[0.18em] tabular transition-colors duration-300 ${
                    s === size
                      ? "border-navy bg-navy text-ink-invert"
                      : "border-line-strong text-ink hover:border-navy"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!product.inStock}
              className="pill pill-navy flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-50"
            >
              {added ? (
                <>
                  <CheckIcon className="h-4 w-4" />
                  Toegevoegd
                </>
              ) : (
                "In winkelwagen"
              )}
            </button>
            <Link
              href={`/product/${product.slug}`}
              className="pill pill-outline flex-1 justify-center"
            >
              Bekijk product
              <ArrowDiagonal className="h-2 w-2" />
            </Link>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <TruckIcon className="h-4 w-4" />
              Binnen 2 werkdagen thuis
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldIcon className="h-4 w-4" />
              Veilig betalen met iDEAL
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
