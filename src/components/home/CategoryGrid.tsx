"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Section, SectionHeader } from "@/components/Section";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { categoryTiles, imageForHref, type CategoryTile } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A carousel of compact rows: a small photo beside the name, two rows deep,
 * six on screen at a time on a desktop. Arrows and a progress dash move it —
 * never dots.
 */
export function CategoryGrid() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ width: 100, left: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const ratio = scrollWidth > 0 ? clientWidth / scrollWidth : 1;
    setBar({
      width: Math.min(100, ratio * 100),
      left: scrollWidth > 0 ? (scrollLeft / scrollWidth) * 100 : 0,
    });
    setCanPrev(scrollLeft > 2);
    setCanNext(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    // Observing fires once on attach, which gives the first measurement
    // without calling setState synchronously inside the effect body.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  /** One click moves a whole column, so rows never end up half shown. */
  const step = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const cell = el.firstElementChild as HTMLElement | null;
    const by = cell ? cell.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * by, behavior: "smooth" });
  };

  const arrowClass =
    "flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30";

  return (
    <Section tone="bone" tightBottom>
      <SectionHeader title="Shop per categorie" href="/collectie" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {/* Two rows deep, flowing into columns that scroll sideways */}
        <div
          ref={trackRef}
          tabIndex={0}
          className="hide-scrollbar grid snap-x snap-mandatory grid-flow-col grid-rows-2 gap-x-4 overflow-x-auto overscroll-x-contain auto-cols-[78%] sm:auto-cols-[46%] md:auto-cols-[calc(33.333%-11px)] lg:auto-cols-[calc(33.333%-11px)]"
        >
          {categoryTiles.map((tile) => (
            <CategoryRow key={tile.slug} tile={tile} />
          ))}
        </div>

        {/* Progress line, not dots */}
        <div className="mt-6 flex items-center gap-5">
          <div className="relative h-px flex-1 bg-line-strong">
            <span
              className="absolute top-0 h-px bg-navy transition-[left,width] duration-300 ease-out"
              style={{ width: `${bar.width}%`, left: `${bar.left}%` }}
            />
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={!canPrev}
              aria-label="Vorige categorieën"
              className={arrowClass}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={!canNext}
              aria-label="Volgende categorieën"
              className={arrowClass}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}

function CategoryRow({ tile }: { tile: CategoryTile }) {
  const src = tile.image || imageForHref(`/collectie/${tile.slug}`);

  return (
    <Link
      href={`/collectie/${tile.slug}`}
      className="group flex min-h-16 snap-start items-center gap-3 border-b border-line py-2 pr-2 sm:gap-3.5 sm:py-2.5"
    >
      <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-[12px] border border-line bg-sand transition-colors duration-500 group-hover:border-line-strong sm:h-14 sm:w-14">
        {src && (
          <Image
            src={src}
            alt=""
            fill
            sizes="56px"
            unoptimized
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
          />
        )}
      </span>

      <span className="font-condensed min-w-0 break-words text-[12px] uppercase leading-tight tracking-[0.1em] transition-colors duration-300 group-hover:text-forest sm:text-[13px] sm:tracking-[0.14em]">
        {tile.label}
      </span>
    </Link>
  );
}
