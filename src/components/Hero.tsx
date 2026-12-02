"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { heroSlides } from "@/data/site";
import { ArrowDiagonal } from "./Icons";
import { TrustpilotBadge } from "./TrustpilotBadge";
import { COUNTDOWN_WORDS, useMidnightCountdown } from "./CountdownBar";

const EASE = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 7000;

function Countdown({ label }: { label: string }) {
  // The same midnight clock the header strip runs on, so the two can never
  // disagree on how long Cyber December has left.
  const values = useMidnightCountdown();

  return (
    <div className="flex flex-col items-center gap-3">
      <span className="font-condensed text-[clamp(11px,3vw,14px)] font-semibold uppercase tracking-[0.22em] text-ink-invert">
        {label}
      </span>

      <div className="flex items-stretch gap-2.5 sm:gap-3" role="timer" aria-live="off">
        {values.map((value, i) => (
          <div
            key={COUNTDOWN_WORDS[i]}
            className="flex min-w-[66px] flex-col items-center justify-center gap-0.5 rounded-[10px] bg-ink-invert/92 px-3 py-2.5 backdrop-blur-sm sm:min-w-[78px] sm:py-3"
          >
            <span className="h-display tabular text-[clamp(24px,6vw,34px)] leading-none text-ink">
              {value === null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="font-condensed text-[10px] uppercase tracking-[0.18em] text-ink-muted sm:text-[11px]">
              {COUNTDOWN_WORDS[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const parallax = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = heroSlides[index];
  const timer = useRef<number | null>(null);

  const go = useCallback((next: number) => {
    setIndex((next + heroSlides.length) % heroSlides.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    timer.current = window.setTimeout(
      () => setIndex((i) => (i + 1) % heroSlides.length),
      SLIDE_MS
    );
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [index, paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-navy-deep"
      style={{ minHeight: "max(560px, calc(100svh - var(--hdr-stack)))" }}
      aria-roledescription="carousel"
      aria-label="Uitgelichte collecties"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Backdrop: the outgoing image stays until the new one has faded in */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.image}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: EASE }}
          className="absolute inset-0 -z-10"
        >
          {/* The image drifts slower than the page, so the hero gains depth */}
          <motion.div
            style={{ y: parallax, scale: 1.08 }}
            className="hero-zoom absolute inset-0"
          >
            {slide.imageMobile && (
              <Image
                src={slide.imageMobile}
                alt=""
                fill
                priority={index === 0}
                sizes="100vw"
                unoptimized
                className="object-cover object-[50%_40%] md:hidden"
              />
            )}
            <Image
              src={slide.image}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              unoptimized
              className={`object-cover object-[50%_40%] ${slide.imageMobile ? "max-md:hidden" : ""}`}
            />
          </motion.div>
          <div className="hero-scrim absolute inset-0" />
        </motion.div>
      </AnimatePresence>

      {/* Copy column, swipeable on touch */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragEnd={(_, info) => {
          if (info.offset.x < -70) go(index + 1);
          if (info.offset.x > 70) go(index - 1);
        }}
        className="relative flex min-h-[inherit] items-center"
        style={{ minHeight: "max(560px, calc(100svh - var(--hdr-stack)))" }}
      >
        <div
          className="mx-auto w-full max-w-[1600px]"
          style={{
            paddingInline: "var(--gut)",
            paddingBlock: "clamp(56px, 8vw, 120px)",
          }}
        >
          <div className="mx-auto flex w-full max-w-[860px] flex-col items-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                className="flex w-full flex-col items-center"
              >
                {/* Trustpilot sits above everything, smaller than the copy */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.4, ease: EASE }}
                  className="mb-6 max-w-full rounded-[10px] border border-ink-invert/25 bg-navy-deep/40 px-2.5 py-2 backdrop-blur-sm"
                >
                  <TrustpilotBadge size="xs" full invert />
                </motion.div>

                {slide.eyebrow && (
                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.5, ease: EASE }}
                    className="font-condensed mb-4 text-[clamp(12px,3.4vw,17px)] font-bold uppercase tracking-[0.2em] text-ink-invert"
                  >
                    {slide.eyebrow}
                  </motion.p>
                )}

                {/* Each line rises out of its own mask */}
                <h1 className="h-display text-ink-invert [text-shadow:0_2px_24px_rgba(0,0,0,0.3)]">
                  {slide.lines.map((line, i) => (
                    <span key={line} className="block overflow-hidden">
                      <span
                        className="line-rise block text-[clamp(32px,8.2vw,74px)] font-bold tracking-[0.02em]"
                        style={{ animationDelay: `${i * 0.14}s` }}
                      >
                        {line}
                      </span>
                    </span>
                  ))}
                </h1>

                {slide.highlight && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
                    /* A long offer needs a smaller type size or it runs
                       off a phone. Measured against the narrowest card
                       this hero is shown on, not guessed. */
                    className={`hl-band h-display mt-3 inline-block rounded-[10px] px-[clamp(16px,4vw,32px)] py-[clamp(6px,1.6vw,12px)] font-bold ${
                      slide.highlight.length > 14
                        ? "text-[clamp(23px,6.6vw,62px)]"
                        : "text-[clamp(34px,9.4vw,80px)]"
                    }`}
                  >
                    {/* The offer writes itself in. The ghost copy holds
                        the full width from the first frame, so nothing
                        below it jumps while the letters arrive, and the
                        visible copy is clipped open a character at a
                        time over it. */}
                    <span
                      className="hl-type"
                      style={
                        {
                          "--hl-chars": slide.highlight.length,
                        } as React.CSSProperties
                      }
                    >
                      <span className="hl-type-ghost" aria-hidden="true">
                        {slide.highlight}
                      </span>
                      <span className="hl-type-live">{slide.highlight}</span>
                    </span>
                  </motion.p>
                )}

                {slide.lead && (
                  <motion.p
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.1, delay: 0.6, ease: EASE }}
                    className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-ink-invert/80 md:text-[16px]"
                  >
                    {slide.lead}
                  </motion.p>
                )}

                {slide.countdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.1, delay: 0.68, ease: EASE }}
                    className="mt-8"
                  >
                    <Countdown
                      label={`${slide.eyebrow ?? "Cyber December sale"} eindigt over`}
                    />
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.75, ease: EASE }}
                  className="mt-8 flex w-full flex-wrap items-center justify-center gap-3 sm:gap-4"
                >
                  {slide.actions.map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="btn-glass min-w-[calc(50%-6px)] flex-1 sm:min-w-[232px] sm:flex-none"
                    >
                      {action.label}
                      <ArrowDiagonal className="h-2.5 w-2.5" />
                    </Link>
                  ))}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Dot nav with a progress ring on the active slide */}
      <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center gap-1">
        {heroSlides.map((s, i) => {
          const active = i === index;
          return (
            <button
              key={s.image}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ga naar slide ${i + 1}`}
              aria-current={active}
              className="relative flex h-8 w-8 items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all duration-500 ${
                  active ? "h-1.5 w-1.5 bg-ink-invert" : "h-1.5 w-1.5 bg-ink-invert/35"
                }`}
              />
              {active && (
                <svg
                  viewBox="0 0 32 32"
                  className="absolute inset-0 h-8 w-8 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    stroke="rgba(243,240,234,0.25)"
                    strokeWidth="1"
                  />
                  <motion.circle
                    key={`${index}-${paused}`}
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    stroke="var(--color-ink-invert)"
                    strokeWidth="1"
                    strokeLinecap="round"
                    pathLength={1}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: paused ? 0 : 1 }}
                    transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: "linear" }}
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
