"use client";

import { ChevronLeft, ChevronRight } from "@/components/Icons";

/**
 * The liquid-glass arrows that sit on a product photo.
 *
 * Shared between the product page and the deal on the home page. The deal
 * had only a row of 3px dashes in a dark corner, which read as decoration
 * rather than a control — people did not find the second photo.
 *
 * Wrapping keeps both arrows live at the ends, so neither ever disappears
 * mid-browse and leaves you wondering whether it is broken.
 */
export function GalleryArrows({
  active,
  count,
  goTo,
}: {
  active: number;
  count: number;
  goTo: (index: number) => void;
}) {
  if (count < 2) return null;
  const step = (delta: number) => goTo((active + delta + count) % count);

  return (
    <>
      <button
        type="button"
        onClick={() => step(-1)}
        aria-label="Vorige afbeelding"
        className="glass-arrow absolute left-3 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:left-4 sm:h-12 sm:w-12"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        aria-label="Volgende afbeelding"
        className="glass-arrow absolute right-3 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:right-4 sm:h-12 sm:w-12"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </>
  );
}
