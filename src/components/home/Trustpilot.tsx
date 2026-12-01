"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Section } from "@/components/Section";
import { ChevronLeft, ChevronRight, CheckIcon } from "@/components/Icons";
import { siteConfig, trustpilotReviews } from "@/data/site";

/**
 * Trustpilot's mark is a row of filled green squares with a white star punched
 * out of each, never outline stars. One SVG, five 24px tiles on a 2px rhythm.
 */
function Stars({ className = "h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 24"
      className={`${className} w-auto shrink-0`}
      role="img"
      aria-label="5 van de 5 sterren"
    >
      {[0, 26, 52, 78, 104].map((x) => (
        <g key={x} transform={`translate(${x})`}>
          <rect width="24" height="24" fill="#00b67a" />
          <path
            d="M12 4.2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6-5-2.8-5 2.8 1.2-5.6L4 10l5.6-.6z"
            fill="#fff"
          />
        </g>
      ))}
    </svg>
  );
}

/** Set just above the bulk of the review lengths, so a few clip as on the shop. */
const MAX_BODY = 195;

/** The live shop truncates server-side, so only clipped cards get the link. */
function clip(body: string) {
  if (body.length <= MAX_BODY) return { text: body, truncated: false };
  const cut = body.slice(0, MAX_BODY);
  const atWord = cut.slice(0, cut.lastIndexOf(" "));
  return { text: `${atWord}…`, truncated: true };
}

interface TrustpilotProps {
  /** Lighter version for the product page: no intro, tighter rhythm. */
  compact?: boolean;
  tone?: "bone" | "ivory" | "sand";
}

export function Trustpilot({ compact, tone = "bone" }: TrustpilotProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ width: 100, left: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const score = siteConfig.trustpilotScore.toFixed(1).replace(".", ",");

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

  const step = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const by = card ? card.offsetWidth + 16 : el.clientWidth * 0.85;
    el.scrollBy({ left: direction * by, behavior: "smooth" });
  };

  const arrowClass =
    "flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:border-navy hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30";

  return (
    <Section tone={tone} large={!compact}>
      {/* The rating link sits above the heading, as on the live shop */}
      <header className="mb-8 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start gap-3">
          <a
            href={siteConfig.trustpilotUrl}
            target="_blank"
            rel="noopener nofollow"
            className="flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.trustpilotLogo}
              alt="Trustpilot"
              width={82}
              height={20}
              className="h-[18px] w-auto"
            />
            <Stars className="h-[18px]" />
            <span className="text-[13px] text-ink-soft">
              <strong className="font-semibold text-ink">Uitstekend</strong> ·
              gebaseerd op{" "}
              <span className="tabular">{siteConfig.trustpilotReviews}</span>{" "}
              reviews
            </span>
          </a>

          <h2 className="h-display text-[clamp(26px,4.2vw,48px)]">
            Wat klanten zeggen
          </h2>

          {!compact && (
            <p className="max-w-[48ch] text-[15px] text-ink-soft">
              Ervaringen van mensen die eerder bij ons bestelden.
            </p>
          )}
        </div>

        <a
          href={siteConfig.trustpilotUrl}
          target="_blank"
          rel="noopener nofollow"
          className="flex shrink-0 items-center gap-4 border border-line-strong px-5 py-4"
        >
          <span className="h-display text-[clamp(34px,5vw,52px)] leading-none">
            {score}
          </span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            van de 5
          </span>
          <span className="h-9 w-px bg-[color:var(--color-line)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={siteConfig.trustpilotLogo}
            alt="Trustpilot"
            width={82}
            height={20}
            className="h-5 w-auto"
          />
        </a>
      </header>

      {/* Native scroll track: one card plus a peek of the next on mobile */}
      <div
        ref={trackRef}
        tabIndex={0}
        className="hide-scrollbar -mx-1 flex snap-x snap-proximity gap-4 overflow-x-auto overscroll-x-contain px-1 pb-1"
      >
        {trustpilotReviews.map((review) => {
          const { text, truncated } = clip(review.body);
          return (
            <a
              key={review.author + review.date}
              href={siteConfig.trustpilotUrl}
              target="_blank"
              rel="noopener nofollow"
              className="group flex w-[85%] shrink-0 snap-start flex-col gap-4 border border-line bg-ivory p-6 transition-colors duration-500 hover:border-line-strong sm:w-[60%] md:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
            >
              <div className="flex items-center justify-between gap-3">
                <Stars className="h-4" />
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  <CheckIcon className="h-3.5 w-3.5 text-trustpilot" />
                  Trustpilot-review
                </span>
              </div>

              <p className="flex-1 text-[14px] leading-relaxed text-ink-soft">
                {text}
              </p>

              {truncated && (
                <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted underline-offset-4 group-hover:underline">
                  Lees verder op Trustpilot
                </span>
              )}

              <div className="border-t border-line pt-4 text-[10px] uppercase tracking-[0.24em] text-ink-muted">
                <span className="text-ink">{review.author}</span> · {review.date}
              </div>
            </a>
          );
        })}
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
            aria-label="Vorige reviews"
            className={arrowClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={!canNext}
            aria-label="Volgende reviews"
            className={arrowClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <p className="text-[12.5px] text-ink-muted">
          Een selectie uit onze reviews op Trustpilot.
        </p>
        <a
          href={siteConfig.trustpilotUrl}
          target="_blank"
          rel="noopener nofollow"
          className="pill pill-outline shrink-0 whitespace-nowrap !px-5 !py-3 !text-[10px] !tracking-[0.16em] sm:!px-7 sm:!text-[11px] sm:!tracking-[0.22em]"
        >
          <span className="sm:hidden">Alle reviews</span>
          <span className="hidden sm:inline">Alle reviews op Trustpilot</span>
        </a>
      </div>
    </Section>
  );
}
