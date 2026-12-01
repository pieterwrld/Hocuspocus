"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { getDiscountPercentage, type Product } from "@/data/products";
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

  const discount = getDiscountPercentage(product);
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
        className="relative aspect-[4/5] overflow-hidden bg-sand"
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

        {/* Square badge, top-left, never a rounded pill */}
        <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5 sm:left-4 sm:top-4">
          {product.badge === "NIEUW" && (
            <span className="bg-forest px-2.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-ink-invert">
              Nieuw
            </span>
          )}
          {discount !== null && discount > 0 && (
            <span className="bg-ivory/90 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-ink">
              −{discount}%
            </span>
          )}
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
            <p className="px-4 pt-3 text-[10px] uppercase tracking-[0.26em] text-ink-muted">
              Direct toevoegen
            </p>
            <div className="flex flex-wrap gap-1.5 p-4 pt-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleAdd(size)}
                  aria-label={`${product.name}, maat ${size}, toevoegen aan winkelwagen`}
                  className="tabular flex h-9 min-w-9 items-center justify-center border border-line-strong px-2.5 text-[11px] transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-ink-invert"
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

      <div className="flex flex-1 flex-col gap-1.5 pt-4">
        <p className="text-[10px] uppercase tracking-[0.26em] text-ink-muted">
          {product.brand}
        </p>
        <h3 className="text-[11.5px] uppercase leading-snug tracking-[0.18em]">
          <Link href={`/product/${product.slug}`} className="hover:text-forest">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1.5">
          {onSale && (
            <span className="tabular text-[12px] text-ink-muted line-through">
              {formatPrice(product.regularPrice)}
            </span>
          )}
          <span
            className={`tabular text-[13px] font-medium ${onSale ? "text-clay" : "text-ink"}`}
          >
            {formatPrice(price)}
          </span>
        </div>

        {/* Mobile has no hover, so sizes live inline under the card */}
        {product.inStock && (
          <div className="flex flex-wrap gap-1.5 pt-1.5 md:hidden">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleAdd(size)}
                aria-label={`${product.name}, maat ${size}, toevoegen aan winkelwagen`}
                className="tabular flex h-10 min-w-10 items-center justify-center border border-line px-2.5 text-[11px] transition-colors duration-300 active:bg-navy active:text-ink-invert"
              >
                {justAdded === size ? (
                  <CheckIcon className="mx-auto h-3 w-3" />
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
