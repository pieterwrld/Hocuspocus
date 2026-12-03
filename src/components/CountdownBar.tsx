"use client";

import { useEffect, useState } from "react";

/** Milliseconds until the next local midnight, so the clock resets daily. */
function msUntilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

export function useMidnightCountdown(): (number | null)[] {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock only starts after hydration so server and client markup match
    setLeft(msUntilMidnight());
    const id = window.setInterval(() => setLeft(msUntilMidnight()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (left === null) return [null, null, null, null];
  return [
    Math.floor(left / 86400000),
    Math.floor(left / 3600000) % 24,
    Math.floor(left / 60000) % 60,
    Math.floor(left / 1000) % 60,
  ];
}

export const COUNTDOWN_UNITS = ["d", "u", "m", "s"] as const;
/** The spelled-out labels the live shop uses on its wide countdown bars. */
export const COUNTDOWN_WORDS = ["dagen", "uur", "min", "sec"] as const;

const pad = (value: number | null) =>
  value === null ? "--" : String(value).padStart(2, "0");

interface UnitsProps {
  /** `block` is the boxed, spelled-out clock used on the wide banners. */
  variant?: "block" | "inline";
  /** Dark digits on the neon ground, or neon digits on a dark ground. */
  tone?: "onNeon" | "onDark" | "onLight";
  className?: string;
}

/**
 * The four digit groups, shared by the strip under the header, the campaign
 * band, the collection banner and the 4=3 panel on a product page, so every
 * clock on the shop looks and reads the same.
 */
export function CountdownUnits({
  variant = "block",
  tone = "onNeon",
  className = "",
}: UnitsProps) {
  const values = useMidnightCountdown();

  if (variant === "inline") {
    // Small pale chips with the campaign colour inside them, the way the live
    // shop draws its strip. They stay boxed at every width.
    const chip =
      tone === "onDark"
        ? "bg-navy-soft text-camel"
        : "bg-bone text-ink";

    return (
      <span
        className={`flex shrink-0 items-center gap-1 sm:gap-1.5 ${className}`}
        role="timer"
        aria-live="off"
      >
        {values.map((value, i) => (
          <span
            key={COUNTDOWN_UNITS[i]}
            className={`tabular font-condensed inline-flex items-baseline justify-center gap-[1px] rounded-[5px] px-1.5 py-1 font-bold leading-none sm:gap-0.5 sm:px-2 ${chip}`}
            style={{ fontSize: "clamp(11px, 3.1vw, 15px)" }}
          >
            {pad(value)}
            <span
              className="uppercase opacity-55"
              style={{ fontSize: "clamp(8.5px, 2.2vw, 10px)" }}
            >
              {COUNTDOWN_UNITS[i]}
            </span>
          </span>
        ))}
      </span>
    );
  }

  const box =
    tone === "onDark"
      ? "bg-camel text-ink"
      : tone === "onLight"
        ? "bg-navy text-ink-invert"
        : "bg-navy text-ink-invert";
  const word =
    tone === "onDark" ? "text-ink/60" : "text-camel";

  return (
    <div
      className={`flex items-stretch gap-2 ${className}`}
      role="timer"
      aria-live="off"
    >
      {values.map((value, i) => (
        <div
          key={COUNTDOWN_WORDS[i]}
          className={`flex min-w-[56px] flex-1 flex-col items-center justify-center gap-1 px-2 py-2.5 sm:min-w-[66px] sm:py-3 ${box}`}
        >
          <span className="h-display tabular text-[22px] leading-none sm:text-[26px]">
            {pad(value)}
          </span>
          <span
            className={`font-condensed text-[9px] uppercase tracking-[0.18em] sm:text-[10px] ${word}`}
          >
            {COUNTDOWN_WORDS[i]}
          </span>
        </div>
      ))}
    </div>
  );
}

type Tone = "neon" | "dark";

interface CountdownBarProps {
  label?: string;
  /** Used below 640px, where the full sentence will not fit on one line. */
  labelShort?: string;
  tone?: Tone;
}

/**
 * The strip directly under the header: label and clock always on one line.
 * Both scale with the viewport rather than wrapping, because a broken-up
 * countdown looked like a bug on a phone.
 */
export function CountdownBar({
  label = "Cyber December sale eindigt over",
  labelShort = "Cyber December eindigt over",
  tone = "neon",
}: CountdownBarProps) {
  const neon = tone === "neon";

  return (
    <div
      className={`w-full border-y ${
        neon
          ? "border-ink/15 bg-camel text-ink"
          : "border-line-dark bg-navy text-ink-invert"
      }`}
    >
      <div
        className="mx-auto flex max-w-[1600px] flex-nowrap items-center justify-center gap-x-2.5 overflow-hidden whitespace-nowrap py-2 sm:gap-x-4"
        style={{ paddingInline: "var(--gut)" }}
      >
        {/* Sentence case, as the live strip runs it: it reads calmer and
            leaves room for the clock on one line at every width. */}
        <span
          className={`font-condensed shrink-0 font-semibold leading-none ${
            neon ? "text-ink" : "text-ink-invert/85"
          }`}
          style={{ fontSize: "clamp(11px, 3.1vw, 15px)" }}
        >
          <span className="sm:hidden">{labelShort}</span>
          <span className="hidden sm:inline">{label}</span>
        </span>

        <CountdownUnits variant="inline" tone={neon ? "onNeon" : "onDark"} />
      </div>
    </div>
  );
}
