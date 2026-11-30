"use client";

import { useRef } from "react";
import { Section } from "@/components/Section";
import { CheckIcon, ChevronLeft, ChevronRight, StarIcon } from "@/components/Icons";
import { featuredReviews, siteConfig } from "@/data/site";

export function ReviewSlider() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * (track.clientWidth * 0.8),
      behavior: "smooth",
    });
  };

  return (
    <Section tone="sand">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex gap-0.5" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} className="h-4 w-4 text-trustpilot" />
            ))}
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em]">
            <span className="font-medium">Uitstekend</span>
            <span className="text-ink-muted">
              {" "}
              · {siteConfig.happyCustomers} tevreden klanten
            </span>
          </p>
        </div>

        <div className="hidden gap-px bg-line-strong md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Vorige reviews"
            className="bg-sand p-3 text-ink transition-colors duration-500 hover:bg-navy hover:text-ink-invert"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Volgende reviews"
            className="bg-sand p-3 text-ink transition-colors duration-500 hover:bg-navy hover:text-ink-invert"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="hide-scrollbar -mx-[var(--gut)] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gut)] pb-1"
      >
        {featuredReviews.map((review) => (
          <figure
            key={review.author}
            className="flex w-[82vw] shrink-0 snap-start flex-col gap-4 border border-line bg-ivory p-6 sm:w-[46vw] lg:w-[25vw] lg:max-w-[360px]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                {review.author}
              </span>
              {review.verified && (
                <span className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.2em] text-forest">
                  <CheckIcon className="h-3 w-3" />
                  Geverifieerd
                </span>
              )}
            </div>

            {review.title && (
              <figcaption className="text-[12px] uppercase tracking-[0.2em] text-ink">
                {review.title}
              </figcaption>
            )}

            <blockquote className="text-[14px] leading-relaxed text-ink-soft">
              {review.body}
            </blockquote>
          </figure>
        ))}
      </div>
    </Section>
  );
}
