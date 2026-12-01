"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { heroSlides, siteConfig } from "@/data/site";
import { ArrowDiagonal, StarIcon } from "./Icons";

const EASE = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 7000;

/** Milliseconds left until the end of the current month. */
function msUntilMonthEnd() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return Math.max(0, end.getTime() - now.getTime());
}

function Countdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock starts after hydration so server and client markup match
    setLeft(msUntilMonthEnd());
    const id = window.setInterval(() => setLeft(msUntilMonthEnd()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const units =
    left === null
      ? [
          ["--", "d"],
          ["--", "u"],
          ["--", "m"],
          ["--", "s"],
        ]
      : [
          [Math.floor(left / 86400000), "d"],
          [Math.floor(left / 3600000) % 24, "u"],
          [Math.floor(left / 60000) % 60, "m"],
          [Math.floor(left / 1000) % 60, "s"],
        ];

  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[10px] uppercase tracking-[0.24em] text-ink-invert/70">
        Eindigt over
      </span>
      <div className="flex gap-1.5">
        {units.map(([value, unit]) => (
          <span
            key={unit}
            className="tabular flex min-w-11 items-baseline justify-center gap-0.5 border border-ink-invert/25 bg-navy-deep/40 px-2 py-1.5 text-[14px] font-medium text-ink-invert backdrop-blur-sm"
          >
            {typeof value === "number" ? String(value).padStart(2, "0") : value}
            <span className="text-[10px] uppercase tracking-[0.1em] text-ink-invert/60">
              {unit}
            </span>
          </span>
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
          <div className="w-full max-w-[min(780px,100%)]">
            <AnimatePresence mode="wait">
              <motion.div key={index} className="flex flex-col items-start">
                {/* Trustpilot badge sits above the headline */}
                <motion.a
                  href={siteConfig.trustpilotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
                  className="mb-7 inline-flex items-center gap-2.5 border border-ink-invert/25 bg-navy-deep/30 px-3.5 py-2 backdrop-blur-sm"
                >
                  <span className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon key={i} className="h-3 w-3 text-trustpilot" />
                    ))}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-ink-invert">
                    {siteConfig.trustpilotScore.toString().replace(".", ",")}/5 ·{" "}
                    {siteConfig.trustpilotReviews} reviews
                  </span>
                </motion.a>

                <motion.p
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.5, ease: EASE }}
                  className="eyebrow mb-5 text-ink-invert/70"
                >
                  {slide.eyebrow}
                </motion.p>

                {/* Each line rises out of its own mask */}
                <h1 className="h-display text-ink-invert [text-shadow:0_2px_24px_rgba(0,0,0,0.25)]">
                  {slide.lines.map((line, i) => (
                    <span key={line} className="block overflow-hidden">
                      <span
                        className="line-rise block text-[clamp(34px,6.4vw,76px)] tracking-[0.04em]"
                        style={{ animationDelay: `${i * 0.14}s` }}
                      >
                        {line}
                      </span>
                    </span>
                  ))}
                </h1>

                {slide.lead && (
                  <motion.p
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.1, delay: 0.6, ease: EASE }}
                    className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-ink-invert/75 md:text-[16px]"
                  >
                    {slide.lead}
                  </motion.p>
                )}

                {slide.countdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.1, delay: 0.68, ease: EASE }}
                    className="mt-7"
                  >
                    <Countdown />
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.75, ease: EASE }}
                  className="mt-9 grid w-full grid-cols-1 gap-3.5 sm:flex sm:w-auto sm:gap-[22px]"
                >
                  {slide.actions.map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      className={`pill ${action.variant === "navy" ? "pill-navy" : "pill-light"} w-full sm:w-auto sm:min-w-[220px]`}
                    >
                      {action.label}
                      <ArrowDiagonal className="h-2 w-2" />
                    </Link>
                  ))}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Dot nav with a progress ring on the active slide */}
      <div
        className="absolute bottom-7 z-20 flex items-center gap-3"
        style={{ left: "var(--gut)" }}
      >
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

        <span className="tabular ml-2 text-[10px] uppercase tracking-[0.24em] text-ink-invert/60">
          {String(index + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}
        </span>
      </div>
    </section>
  );
}
