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

type Tone = "neon" | "dark";

interface CountdownBarProps {
  label?: string;
  /** Used below 640px, where the full sentence will not fit on one line. */
  labelShort?: string;
  tone?: Tone;
  compact?: boolean;
}

/**
 * A single strip: label and clock always on one line. Below 640px the digits
 * drop their boxes and the label shortens, because a wrapped countdown looked
 * broken on a phone.
 */
export function CountdownBar({
  label = "Cyber December sale eindigt over",
  labelShort = "Cyber December eindigt over",
  tone = "neon",
  compact,
}: CountdownBarProps) {
  const values = useMidnightCountdown();
  const neon = tone === "neon";

  return (
    <div
      className={`w-full border-y ${
        neon
          ? "border-camel bg-camel text-ink"
          : "border-line-dark bg-navy text-ink-invert"
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1600px] flex-nowrap items-center justify-center gap-x-2 overflow-hidden whitespace-nowrap sm:gap-x-4 ${
          compact ? "py-2" : "py-2.5"
        }`}
        style={{ paddingInline: "var(--gut)" }}
      >
        <span
          className={`font-condensed shrink-0 uppercase leading-none tracking-[0.14em] sm:tracking-[0.22em] ${
            compact ? "text-[10px] sm:text-[11px]" : "text-[10px] sm:text-[12px]"
          } ${neon ? "text-ink" : "text-ink-invert/80"}`}
        >
          <span className="sm:hidden">{labelShort}</span>
          <span className="hidden sm:inline">{label}</span>
        </span>

        <span
          className="flex shrink-0 items-center gap-1 sm:gap-1.5"
          role="timer"
          aria-live="off"
        >
          {values.map((value, i) => (
            <span
              key={COUNTDOWN_UNITS[i]}
              className={`tabular font-condensed inline-flex items-baseline justify-center gap-[1px] font-semibold leading-none sm:min-w-10 sm:gap-0.5 sm:border sm:px-2 sm:py-1.5 ${
                compact
                  ? "text-[11px] sm:text-[12px]"
                  : "text-[12px] sm:text-[13px]"
              } ${
                neon
                  ? "text-ink sm:border-ink/25 sm:bg-bone/70"
                  : "text-camel sm:border-camel/40 sm:bg-navy-soft"
              }`}
            >
              {value === null ? "--" : String(value).padStart(2, "0")}
              <span
                className={`text-[9px] uppercase sm:text-[10px] ${
                  neon ? "text-ink/55" : "text-camel/70"
                }`}
              >
                {COUNTDOWN_UNITS[i]}
              </span>
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
