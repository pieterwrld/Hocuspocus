"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Section, SectionHeader } from "@/components/Section";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { categoryTiles } from "@/data/site";

export function CategoryCarousel() {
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

  return (
    <Section tone="bone">
      <div className="flex items-end justify-between gap-6">
        <SectionHeader eyebrow="Categorieën" title="Shop per categorie" />
        <div className="mb-10 hidden shrink-0 gap-2 md:mb-14 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            disabled={atStart}
            aria-label="Vorige categorieën"
            className="flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            disabled={atEnd}
            aria-label="Volgende categorieën"
            className="flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        onScroll={sync}
        className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto sm:gap-4"
      >
        {categoryTiles.map((tile) => (
          <li
            key={tile.slug}
            className="w-[146px] shrink-0 snap-start sm:w-[200px] lg:w-[216px]"
          >
            <Link href={`/collectie/${tile.slug}`} className="group block">
              {/* The one place rounded corners are allowed */}
              <div className="relative aspect-square overflow-hidden rounded-[20px] bg-sand">
                <Image
                  src={tile.image}
                  alt={tile.label}
                  fill
                  sizes="(min-width: 1024px) 216px, (min-width: 640px) 200px, 146px"
                  className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent" />
                <span className="absolute bottom-4 left-4 right-3 text-[10px] uppercase leading-tight tracking-[0.22em] text-ink-invert">
                  {tile.label}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
