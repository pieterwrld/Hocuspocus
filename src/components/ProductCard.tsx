"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";
import { CheckIcon } from "./Icons";

interface ProductCardProps {
  product: Product;
  /** Index within its grid, used to stagger the reveal. */
  index?: number;
  priority?: boolean;
  /** Off inside horizontal rails, where cards start outside the viewport and
   *  would otherwise stay invisible until scrolled in. */
  reveal?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  priority,
  reveal = true,
}: ProductCardProps) {
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const price = product.salePrice ?? product.regularPrice;
  const onSale = product.salePrice !== null;

  const handleAdd = (size: string) => {
    add(product, size, frameRef.current?.getBoundingClientRect() ?? null);
    setJustAdded(size);
    window.setTimeout(() => setJustAdded(null), 1400);
  };

  return (
    <motion.article
      initial={reveal ? { opacity: 0, y: 24 } : false}
      whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.7,
        delay: Math.min(index, 5) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex flex-col"
    >
      <div
        ref={frameRef}
        className="relative aspect-[3/4] overflow-hidden bg-sand"
      >
        <Link href={`/product/${product.slug}`} className="absolute inset-0 z-10">
          <span className="sr-only">{product.name}</span>
        </Link>

        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
          priority={priority}
          className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
          unoptimized
        />

        {/* One square badge, top-left, never a rounded pill. Two labels on a
            single photo read as clutter on an archive page, so the campaign
            badge wins and "Nieuw" only shows when there is no sale. */}
        <div className="absolute left-3 top-3 z-20 sm:left-4 sm:top-4">
          {onSale ? (
            <span className="font-condensed bg-camel px-2 py-1 text-[9px] font-bold uppercase leading-none tracking-[0.1em] text-ink sm:text-[9.5px]">
              Cyber December
            </span>
          ) : product.badge === "NIEUW" ? (
            <span className="font-condensed bg-navy px-2 py-1 text-[9px] font-bold uppercase leading-none tracking-[0.1em] text-ink-invert sm:text-[9.5px]">
              Nieuw
            </span>
          ) : null}
        </div>

        {!product.inStock && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-navy/55">
            <span className="border border-ink-invert/50 px-4 py-2 text-[10px] uppercase tracking-[0.26em] text-ink-invert">
              Uitverkocht
            </span>
          </div>
        )}

        {/* Quick-add slides up from under the frame on hover */}
        {product.inStock && (
          <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full bg-ivory/95 backdrop-blur-sm transition-transform duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 focus-within:translate-y-0 max-md:hidden">
            <p className="font-condensed px-4 pt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              Direct toevoegen
            </p>
            <div className="flex flex-wrap gap-1.5 p-4 pt-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleAdd(size)}
                  aria-label={`${product.name}, maat ${size}, toevoegen aan winkelwagen`}
                  className="tabular font-condensed flex h-9 min-w-9 items-center justify-center border border-line-strong px-2.5 text-[12px] font-bold transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-ink-invert"
                >
                  {justAdded === size ? (
                    <CheckIcon className="mx-auto h-3.5 w-3.5" />
                  ) : (
                    size
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 pt-3">
        <p className="font-condensed text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          {product.brand}
        </p>
        <h3 className="font-condensed text-[14px] font-bold uppercase leading-snug tracking-[0.04em]">
          <Link href={`/product/${product.slug}`} className="hover:text-forest">
            {product.name}
          </Link>
        </h3>
        <div className="flex items-baseline gap-2 pt-0.5">
          {onSale && (
            <span className="price text-[14px] font-semibold text-ink-muted line-through">
              {formatPrice(product.regularPrice)}
            </span>
          )}
          <span
            className={`price text-[17px] font-bold ${onSale ? "text-clay" : "text-ink"}`}
          >
            {formatPrice(price)}
          </span>
        </div>

        {/* Mobile has no hover, so sizes live inline under the card */}
        {product.inStock && (
          <div className="hide-scrollbar flex flex-nowrap gap-[3px] overflow-x-auto pt-2 md:hidden">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleAdd(size)}
                aria-label={`${product.name}, maat ${size}, toevoegen aan winkelwagen`}
                className="tabular font-condensed flex h-8 min-w-7 shrink-0 items-center justify-center border border-line-strong px-1 text-[11px] font-bold leading-none transition-colors duration-300 active:bg-navy active:text-ink-invert"
              >
                {justAdded === size ? (
                  <CheckIcon className="mx-auto h-2.5 w-2.5" />
                ) : (
                  size
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}
