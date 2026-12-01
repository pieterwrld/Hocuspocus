"use client";

import { useEffect, useState } from "react";

/** Milliseconds until the next local midnight, so the clock resets daily. */
function msUntilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

type Tone = "neon" | "dark";

interface CountdownBarProps {
  label?: string;
  tone?: Tone;
  compact?: boolean;
}

const UNITS = ["d", "u", "m", "s"] as const;

export function CountdownBar({
  label = "Cyber December sale eindigt over",
  tone = "neon",
  compact,
}: CountdownBarProps) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock only starts after hydration so server and client markup match
    setLeft(msUntilMidnight());
    const id = window.setInterval(() => setLeft(msUntilMidnight()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const values: (number | null)[] =
    left === null
      ? [null, null, null, null]
      : [
          Math.floor(left / 86400000),
          Math.floor(left / 3600000) % 24,
          Math.floor(left / 60000) % 60,
          Math.floor(left / 1000) % 60,
        ];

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
        className={`mx-auto flex max-w-[1600px] flex-wrap items-center justify-center gap-x-4 gap-y-2 ${
          compact ? "py-2" : "py-2.5"
        }`}
        style={{ paddingInline: "var(--gut)" }}
      >
        <span
          className={`text-center uppercase tracking-[0.22em] ${
            compact ? "text-[10px]" : "text-[11px]"
          } ${neon ? "text-ink" : "text-ink-invert/80"}`}
        >
          {label}
        </span>

        <div className="flex items-center gap-1.5" role="timer" aria-live="off">
          {values.map((value, i) => (
            <span
              key={UNITS[i]}
              className={`tabular flex min-w-10 items-baseline justify-center gap-0.5 border px-2 py-1 font-medium ${
                compact ? "text-[12px]" : "text-[13px]"
              } ${
                neon
                  ? "border-ink/25 bg-bone/70 text-ink"
                  : "border-camel/40 bg-navy-soft text-camel"
              }`}
            >
              {value === null ? "--" : String(value).padStart(2, "0")}
              <span
                className={`text-[10px] uppercase ${
                  neon ? "text-ink/55" : "text-camel/70"
                }`}
              >
                {UNITS[i]}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
