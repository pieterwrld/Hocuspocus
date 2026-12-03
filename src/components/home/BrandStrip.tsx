"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Section, SectionHeader } from "@/components/Section";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { products as bundled, type Product } from "@/data/products";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function topBrands(list: Product[], limit: number) {
  const counts = new Map<string, number>();
  for (const product of list) {
    counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([brand, count]) => ({ brand, count }));
}

export function BrandStrip({ catalogue }: { catalogue?: Product[] }) {
  const products = catalogue ?? bundled;
  const brands = useMemo(() => topBrands(products, 20), [products]);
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

  const scrollBy = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const arrowClass =
    "flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30";

  return (
    <Section tone="ivory">
      <div className="flex items-end justify-between gap-6">
        <SectionHeader eyebrow="Merken" title="Shop op merk" />
        <div className="mb-10 hidden shrink-0 gap-2 md:mb-14 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            disabled={atStart}
            aria-label="Vorige merken"
            className={arrowClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            disabled={atEnd}
            aria-label="Volgende merken"
            className={arrowClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        onScroll={sync}
        className="hide-scrollbar flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain scroll-px-3 py-1 sm:gap-4 sm:scroll-px-4"
      >
        {brands.map(({ brand, count }) => (
          <li key={brand} className="w-[190px] shrink-0 snap-start">
            <Link
              href={`/collectie?merk=${slugify(brand)}`}
              className="group flex h-full flex-col justify-between gap-5 border border-line-strong p-5 transition-colors duration-500 hover:bg-navy hover:text-ink-invert"
            >
              <span className="text-[11px] uppercase leading-tight tracking-[0.22em]">
                {brand}
              </span>
              <span className="tabular text-[10px] uppercase tracking-[0.2em] text-ink-muted transition-colors duration-500 group-hover:text-ink-invert/60">
                {count} {count === 1 ? "product" : "producten"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
