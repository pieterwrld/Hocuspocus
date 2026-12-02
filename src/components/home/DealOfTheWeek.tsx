"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CartIcon, CheckIcon } from "@/components/Icons";
import { GalleryArrows } from "@/components/shop/GalleryArrows";
import {
  products as bundled,
  type Product,
} from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";

/**
 * The deal is driven by this one slug. Change it to feature another product.
 * The shop's current pick lives at hoodfash.com/product/moncler-vezere-winterjas.
 */
const FEATURED_SLUG = "moncler-vezere-winterjas";

const JACKET_POINTS = [
  "Gevuld met synthetisch dons",
  "Hoge kraag tegen wind",
  "Rits met knoopsluiting",
  "Regular fit",
];

const GENERIC_POINTS = [
  "Premium kwaliteit",
  "Met de hand gecontroleerd",
  "Draagt comfortabel",
  "Regular fit",
];

const JACKET_CATEGORIES = [
  "winterjassen",
  "tussenjassen",
  "zomerjassen",
  "bodywarmers",
  "winterjassen dames",
];

/** Jackets get the warmth copy, anything else a neutral set. */
function pointsFor(product: Product): string[] {
  const isJacket = product.categories.some((c) =>
    JACKET_CATEGORIES.includes(c.toLowerCase())
  );
  return isJacket ? JACKET_POINTS : GENERIC_POINTS;
}

/**
 * The chosen product, or nothing.
 *
 * This used to fall back to "the first thing on sale" when the chosen
 * slug was missing, which is how a Moncler Vezere quietly became an
 * Ajax shirt the moment the Moncler went out of stock and dropped out
 * of the catalogue. A deal of the week that silently becomes a
 * different product is worse than no deal at all: nobody notices, and
 * the shop advertises something it did not choose.
 *
 * So it is the product or the section is not rendered, and the panel
 * says plainly which product it is pointing at.
 */
function resolveFeatured(list: Product[], slug: string): Product | null {
  return list.find((p) => p.slug === slug) ?? null;
}

export function DealOfTheWeek({
  catalogue,
  featuredSlug,
}: {
  catalogue?: Product[];
  /** Set in the admin panel; falls back to the slug built in here. */
  featuredSlug?: string;
}) {
  const product = resolveFeatured(
    catalogue ?? bundled,
    featuredSlug?.trim() || FEATURED_SLUG
  );
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [shot, setShot] = useState(0);

  if (!product) return null;

  const images = [product.image, ...product.gallery].filter(Boolean);
  const current = images[Math.min(shot, images.length - 1)] ?? product.image;
  const price = product.salePrice ?? product.regularPrice;
  const onSale = product.salePrice !== null;
  const saving = onSale ? product.regularPrice - price : 0;
  const points = pointsFor(product);

  const handleAdd = () => {
    // A product with no sizes is bought as it is; one with a single size
    // needs no choosing. Only a real run demands a pick.
    const chosen =
      size ?? (product.sizes.length <= 1 ? (product.sizes[0] ?? "") : null);
    if (chosen === null) {
      setError(true);
      return;
    }
    setError(false);
    add(product, chosen, frameRef.current?.getBoundingClientRect() ?? null);
  };

  return (
    <section className="bg-navy text-ink-invert">
      {/* No gutter and no gap: the two halves meet edge to edge */}
      <div className="grid lg:grid-cols-2">
        <motion.div
          ref={frameRef}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-square overflow-hidden bg-navy-soft lg:aspect-auto lg:min-h-[600px]"
        >
          <Image
            key={current}
            src={current}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            unoptimized
            priority
            className="object-cover"
          />

          <span className="absolute left-5 top-5 bg-camel px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-ink">
            Deal van de week
          </span>

          <GalleryArrows
            active={shot}
            count={images.length}
            goTo={setShot}
          />

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setShot(i)}
                  aria-label={`Toon foto ${i + 1} van ${images.length}`}
                  aria-current={i === shot}
                  className="flex h-9 items-center px-0.5"
                >
                  <span
                    className={`block h-[4px] rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-[width,background-color] duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] ${
                      i === shot ? "w-10 bg-ink-invert" : "w-5 bg-ink-invert/65"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        <div
          className="flex flex-col justify-center py-12 lg:py-16"
          style={{ paddingInline: "var(--gut)" }}
        >
          <p className="text-[11px] uppercase tracking-[0.26em] text-camel">
            Cyber December deal van de week
          </p>

          <h2 className="h-display mt-4 max-w-[16ch] text-[clamp(32px,4.6vw,62px)]">
            {product.name}
          </h2>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-3">
            {onSale && (
              <span className="tabular text-[17px] text-ink-invert/45 line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
            <span className="h-display tabular text-[clamp(30px,3.4vw,44px)]">
              {formatPrice(price)}
            </span>
            {saving > 0 && (
              <span className="bg-camel px-3 py-1.5 text-[12px] font-medium text-ink">
                Je bespaart {formatPrice(saving)}
              </span>
            )}
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-line-dark pt-7 sm:grid-cols-2">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[14px] text-ink-invert/85"
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-camel" />
                {point}
              </li>
            ))}
          </ul>

          {product.sizes.length > 1 && (
          <div className="mt-8 border-t border-line-dark pt-7">
            <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-ink-invert/60">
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
                  className={`tabular font-condensed flex h-12 min-w-12 items-center justify-center border px-3.5 text-[14px] font-medium transition-colors duration-300 ${
                    size === s
                      ? "border-ink-invert bg-ink-invert text-ink"
                      : "border-ink-invert/35 text-ink-invert hover:border-ink-invert hover:bg-ink-invert/10"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {error && (
              <p className="mt-2.5 text-[13px] text-camel">Kies eerst een maat</p>
            )}
          </div>
          )}

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={handleAdd}
              className="btn-block btn-block-light !py-0 h-[56px] w-full !gap-3 !px-7 !text-[12px] !tracking-[0.18em] sm:w-auto sm:min-w-[260px] sm:!text-[13px]"
            >
              <CartIcon className="h-4 w-4" />
              In winkelwagen
            </button>
            <Link
              href={`/product/${product.slug}`}
              className="nav-link font-condensed self-center text-[13px] uppercase tracking-[0.18em] text-ink-invert/75 hover:text-ink-invert sm:self-auto"
            >
              Bekijk product
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2">
            {["Binnen 2 werkdagen thuis", "Veilig betalen met iDEAL"].map((line) => (
              <span
                key={line}
                className="flex items-center gap-2 text-[13px] text-ink-invert/65"
              >
                <CheckIcon className="h-4 w-4 shrink-0 text-camel" />
                {line}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
