"use client";

import { CountdownUnits } from "./CountdownBar";

interface CountdownBannerProps {
  title?: string;
  label?: string;
}

/**
 * The wide campaign banner the live shop puts straight under the black page
 * header on every collection page: the campaign name, "eindigt over", and the
 * clock spelled out in dagen / uur / min / sec. Same structure, this shop's
 * neon blue.
 */
export function CountdownBanner({
  title = "Cyber December sale",
  label = "eindigt over",
}: CountdownBannerProps) {
  return (
    <section className="border-b border-ink/15 bg-camel text-ink">
      <div
        className="mx-auto flex max-w-[1600px] flex-col items-center justify-center gap-4 py-5 text-center sm:flex-row sm:gap-7 sm:py-6"
        style={{ paddingInline: "var(--gut)" }}
      >
        <p className="font-condensed flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1 uppercase leading-none">
          <span className="h-display text-[clamp(18px,4.4vw,30px)]">
            {title}
          </span>
          <span className="text-[clamp(10px,2.6vw,13px)] tracking-[0.24em] text-ink/70">
            {label}
          </span>
        </p>

        <CountdownUnits tone="onNeon" className="w-full sm:w-auto" />
      </div>
    </section>
  );
}
