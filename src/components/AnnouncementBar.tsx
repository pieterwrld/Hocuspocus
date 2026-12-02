"use client";

import { announcements } from "@/data/site";

/**
 * The top line of the fixed header: a marquee of promises. The list is
 * rendered twice so the -50% translate in `.animate-marquee` loops
 * seamlessly. The countdown that used to sit under it now lives below the
 * logo row, where the client wants it.
 */
export function AnnouncementBar() {
  const track = [...announcements, ...announcements];

  return (
    <div className="relative z-[55]">
      <div className="marquee-host overflow-hidden bg-navy-deep text-ink-invert">
        <div
          className="animate-marquee flex w-max items-center py-2.5"
          style={{ "--marquee-duration": "20s" } as React.CSSProperties}
        >
          {track.map((text, i) => (
            <span
              key={i}
              className="flex items-center whitespace-nowrap"
              aria-hidden={i >= announcements.length}
            >
              <span className="font-condensed px-6 text-[13px] font-bold uppercase tracking-[0.18em]">
                {text}
              </span>
              <span className="h-[5px] w-[5px] rotate-45 bg-camel" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
