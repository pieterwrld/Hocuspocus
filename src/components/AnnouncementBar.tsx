import { announcements } from "@/data/site";

/**
 * Sits above the header and never stops moving. The list is rendered twice so
 * the -50% translate in `.animate-marquee` loops seamlessly.
 */
export function AnnouncementBar() {
  const track = [...announcements, ...announcements];

  return (
    <div className="marquee-host relative z-[55] overflow-hidden bg-navy-deep text-ink-invert">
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
            <span className="h-[5px] w-[5px] rotate-45 bg-camel-soft" />
          </span>
        ))}
      </div>
    </div>
  );
}
