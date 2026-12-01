"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Section } from "@/components/Section";
import { CheckIcon } from "@/components/Icons";
import {
  getProductBySlug,
  getSaleProducts,
  products,
  type Product,
} from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";

/**
 * The deal is driven by this one slug. Change it to feature another product.
 * The shop's current pick lives at hoodfash.com/product/moncler-vezere-winterjas.
 */
const FEATURED_SLUG = "moncler-vezere-winterjas";

const SELLING_POINTS = [
  "Gevuld met synthetisch dons",
  "Hoge kraag tegen wind en regen",
  "Rits met knoopsluiting",
  "Regular fit, valt normaal",
];

/** Never let a missing slug empty the section. */
function resolveFeatured(): Product | null {
  return getProductBySlug(FEATURED_SLUG) ?? getSaleProducts()[0] ?? products[0] ?? null;
}

export function DealOfTheWeek() {
  const product = resolveFeatured();
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<string | null>(null);
  const [error, setError] = useState(false);

  if (!product) return null;

  const price = product.salePrice ?? product.regularPrice;
  const onSale = product.salePrice !== null;
  const saving = onSale ? product.regularPrice - price : 0;

  const handleAdd = () => {
    const chosen = size ?? (product.sizes.length === 1 ? product.sizes[0] : null);
    if (!chosen) {
      setError(true);
      return;
    }
    setError(false);
    add(product, chosen, frameRef.current?.getBoundingClientRect() ?? null);
  };

  return (
    <Section tone="ivory">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          ref={frameRef}
          className="relative aspect-[4/5] overflow-hidden bg-sand"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            unoptimized
            className="object-cover"
          />
          <span className="absolute left-4 top-4 bg-camel px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-ink">
            Deal van de week
          </span>
        </motion.div>

        <div className="flex flex-col items-start">
          <p className="text-[11px] uppercase tracking-[0.26em] text-ink-muted">
            {product.brand}
          </p>

          <h2 className="h-display mt-3 text-[clamp(26px,4vw,44px)]">
            {product.name}
          </h2>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            {onSale && (
              <span className="tabular text-[16px] text-ink-muted line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
            <span className="tabular text-[26px] font-medium">
              {formatPrice(price)}
            </span>
            {saving > 0 && (
              <span className="bg-camel-pale px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-ink">
                Je bespaart {formatPrice(saving)}
              </span>
            )}
          </div>

          <ul className="mt-7 flex flex-col gap-2.5">
            {SELLING_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[14px] text-ink-soft"
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-8 w-full">
            <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              Kies je maat
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSize(s);
                    setError(false);
                  }}
                  aria-pressed={size === s}
                  className={`tabular flex h-11 min-w-11 items-center justify-center border px-3 text-[13px] transition-colors duration-300 ${
                    size === s
                      ? "border-navy bg-navy text-ink-invert"
                      : "border-line-strong hover:border-navy"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {error && (
              <p className="mt-2.5 text-[13px] text-clay">Kies eerst een maat</p>
            )}
          </div>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              className="btn-block flex-1"
            >
              In winkelwagen
            </button>
            <Link
              href={`/product/${product.slug}`}
              className="pill pill-outline justify-center sm:w-auto"
            >
              Bekijk product
            </Link>
          </div>

          <p className="mt-5 text-[13px] text-ink-muted">
            Binnen 2 werkdagen thuis. Veilig betalen met iDEAL.
          </p>
        </div>
      </div>
    </Section>
  );
}
