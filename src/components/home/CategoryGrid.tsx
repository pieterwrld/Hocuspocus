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
 * Six per page at every breakpoint — 2x3 on mobile, 3x2 on tablet, 6 across on
 * desktop — so the page count stays the same and the indicator never re-chunks.
 */
const PAGE_SIZE = 6;

const pages: CategoryTile[][] = Array.from(
  { length: Math.ceil(categoryTiles.length / PAGE_SIZE) },
  (_, i) => categoryTiles.slice(i * PAGE_SIZE, i * PAGE_SIZE + PAGE_SIZE)
);

export function CategoryGrid() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  const atStart = page === 0;
  const atEnd = page >= pages.length - 1;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.clientWidth === 0) return;
      setPage(Math.round(el.scrollLeft / el.clientWidth));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = useCallback((index: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  const step = useCallback(
    (direction: 1 | -1) => {
      const el = trackRef.current;
      if (!el) return;
      el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
    },
    []
  );

  const arrows = (
    <div className="flex shrink-0 gap-2">
      <ArrowButton direction="prev" disabled={atStart} onClick={() => step(-1)} />
      <ArrowButton direction="next" disabled={atEnd} onClick={() => step(1)} />
    </div>
  );

  return (
    <Section tone="bone">
      <SectionHeader
        eyebrow="Categorieën"
        title="Shop per categorie"
        href="/collectie"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Categorieën"
          className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {pages.map((group, pageIndex) => (
            <div
              key={pageIndex}
              role="group"
              aria-label={`Pagina ${pageIndex + 1} van ${pages.length}`}
              className="w-full shrink-0 snap-start"
            >
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
                {group.map((tile) => (
                  <Tile key={tile.slug} tile={tile} />
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Dashes, never dots — the active page stretches and darkens */}
        {/* Controls stay left on mobile so the floating WhatsApp button,
            fixed to the bottom-right, cannot sit on top of the arrows. */}
        <div className="mt-7 flex items-center gap-4 md:justify-between">
          <div className="flex items-center gap-2">
            {pages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ga naar pagina ${i + 1}`}
                aria-current={i === page}
                className="flex h-11 items-center"
              >
                <span
                  className={`block h-[3px] transition-[width,background-color] duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] ${
                    i === page ? "w-10 bg-navy" : "w-5 bg-line-strong"
                  }`}
                />
              </button>
            ))}
          </div>

          {arrows}
        </div>
      </motion.div>
    </Section>
  );
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={
        direction === "prev" ? "Vorige categorieën" : "Volgende categorieën"
      }
      className="flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function Tile({ tile }: { tile: CategoryTile }) {
  const src = tile.image || imageForHref(`/collectie/${tile.slug}`);

  return (
    <li>
      <Link href={`/collectie/${tile.slug}`} className="group block">
        {/* The photos are cutouts on white, so the old dark scrim with an
            overlaid white label would have buried them. The product sits on a
            soft tile and the label reads underneath in black. Category tiles
            are the one place rounded corners are allowed. */}
        <div className="relative aspect-square overflow-hidden rounded-[20px] border border-line bg-sand transition-colors duration-500 group-hover:border-line-strong">
          {src && (
            <Image
              src={src}
              alt={tile.label}
              fill
              sizes="(min-width: 1280px) 16vw, (min-width: 640px) 31vw, 46vw"
              className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              unoptimized
            />
          )}
        </div>
        <span className="mt-3 block text-center text-[11px] uppercase leading-tight tracking-[0.2em] transition-colors duration-300 group-hover:text-forest">
          {tile.label}
        </span>
      </Link>
    </li>
  );
}
