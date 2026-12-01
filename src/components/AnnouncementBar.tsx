"use client";

import { useEffect, useRef } from "react";
import { announcements } from "@/data/site";
import { CountdownBar } from "./CountdownBar";

/**
 * Sits above the header: a marquee of promises with the Cyber December
 * countdown directly under it. The list is rendered twice so the -50%
 * translate in `.animate-marquee` loops seamlessly.
 *
 * The whole strip lives inside the fixed header, so its height feeds the
 * `--ann` variable that `--hdr-stack` uses to offset the page. Measuring it
 * here keeps that offset correct however tall the strip grows.
 */
export function AnnouncementBar() {
  const track = [...announcements, ...announcements];
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const sync = () =>
      root.style.setProperty("--ann", `${Math.round(el.offsetHeight)}px`);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--ann");
    };
  }, []);

  return (
    <div ref={ref} className="relative z-[55]">
      <div className="marquee-host overflow-hidden bg-navy-deep text-ink-invert">
        <div
          className="animate-marquee flex w-max items-center py-2.5"
          style={{ "--marquee-duration": "42s" } as React.CSSProperties}
        >
          {track.map((text, i) => (
            <span
              key={i}
              className="flex items-center whitespace-nowrap"
              aria-hidden={i >= announcements.length}
            >
              <span className="px-6 text-[10px] uppercase tracking-[0.28em]">
                {text}
              </span>
              <span className="h-[5px] w-[5px] rotate-45 bg-camel" />
            </span>
          ))}
        </div>
      </div>

      <CountdownBar compact />
    </div>
  );
}
