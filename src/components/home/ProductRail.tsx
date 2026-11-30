"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Section, SectionHeader } from "@/components/Section";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/data/products";

type Tone = "bone" | "ivory" | "sand" | "navy" | "forest";

interface ProductRailProps {
  title: string;
  eyebrow?: string;
  products: Product[];
  href?: string;
  tone?: Tone;
}

export function ProductRail({
  title,
  eyebrow,
  products,
  href,
  tone = "bone",
}: ProductRailProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync]);

  // A rail with nothing in it is noise, not an empty state.
  if (products.length === 0) return null;

  const dark = tone === "navy" || tone === "forest";
  const scrollBy = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const arrowClass = `flex h-11 w-11 items-center justify-center border transition-colors duration-500 disabled:pointer-events-none disabled:opacity-30 ${
    dark
      ? "border-line-dark hover:bg-ink-invert hover:text-navy"
      : "border-line-strong hover:bg-navy hover:text-ink-invert"
  }`;

  return (
    <Section tone={tone}>
      <div className="flex items-end justify-between gap-6">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          href={href}
          invert={dark}
        />
        <div className="mb-10 hidden shrink-0 gap-2 md:mb-14 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            disabled={atStart}
            aria-label={`Vorige producten in ${title}`}
            className={arrowClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            disabled={atEnd}
            aria-label={`Volgende producten in ${title}`}
            className={arrowClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        onScroll={sync}
        className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto sm:gap-5 lg:gap-6"
      >
        {products.map((product, i) => (
          <li
            key={product.id}
            className="w-[210px] shrink-0 snap-start sm:w-[260px] lg:w-[300px]"
          >
            <ProductCard product={product} index={i} />
          </li>
        ))}

        {href && (
          <li className="w-[210px] shrink-0 snap-start sm:w-[260px] lg:w-[300px]">
            <div
              className={`flex aspect-[4/5] items-center justify-center border ${
                dark ? "border-line-dark" : "border-line-strong"
              }`}
            >
              <Link
                href={href}
                className={`pill ${dark ? "pill-light" : "pill-outline"}`}
              >
                Shop alles
              </Link>
            </div>
          </li>
        )}
      </ul>
    </Section>
  );
}
