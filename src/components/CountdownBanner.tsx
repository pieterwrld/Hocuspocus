"use client";

import { CountdownUnits } from "./CountdownBar";

interface CountdownBannerProps {
  title?: string;
  label?: string;
}

/**
 * The campaign banner the live shop puts straight under the black page
 * header on a collection page. Compact and on one line: the campaign name
 * in heavy condensed caps, "eindigt over", then the clock. It used to run
 * the tall boxed clock, which swallowed the top of the page.
 */
export function CountdownBanner({
  title = "Cyber December sale",
  label = "eindigt over",
}: CountdownBannerProps) {
  return (
    <section className="border-b border-ink/15 bg-camel text-ink">
      <div
        className="mx-auto flex max-w-[1600px] flex-nowrap items-center justify-center gap-x-2.5 overflow-hidden whitespace-nowrap py-2.5 sm:gap-x-4"
        style={{ paddingInline: "var(--gut)" }}
      >
        <span
          className="h-display shrink-0 font-bold"
          style={{ fontSize: "clamp(13px, 3.6vw, 20px)" }}
        >
          {title}
        </span>

        <span
          className="font-condensed shrink-0 font-semibold text-ink/70"
          style={{ fontSize: "clamp(10px, 2.8vw, 14px)" }}
        >
          {label}
        </span>

        <CountdownUnits variant="inline" tone="onNeon" />
      </div>
    </section>
  );
}
