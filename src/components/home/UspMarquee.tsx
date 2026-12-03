import { iconMap } from "@/components/Icons";
import { heroUsps, type UspItem } from "@/data/site";

type Tone = "navy" | "sand" | "forest" | "neon";

const toneClass: Record<Tone, string> = {
  navy: "bg-navy text-ink-invert border-y border-line-dark",
  sand: "bg-sand text-ink border-y border-line",
  forest: "bg-forest text-ink-invert border-y border-line-dark",
  neon: "bg-camel text-ink border-y border-ink/15",
};

/** The separator has to carry on both a dark and a neon ground. */
const dotClass: Record<Tone, string> = {
  navy: "bg-camel-soft",
  sand: "bg-ink/40",
  forest: "bg-camel-soft",
  neon: "bg-ink/45",
};

interface UspMarqueeProps {
  items?: UspItem[];
  tone?: Tone;
  /** Seconds for one full pass. */
  duration?: number;
  reverse?: boolean;
}

function Track({
  items,
  clone,
  tone,
}: {
  items: UspItem[];
  clone?: boolean;
  tone: Tone;
}) {
  return (
    <>
      {items.map((item, i) => {
        const Icon = iconMap[item.icon];
        return (
          <li
            key={`${item.label}-${i}`}
            aria-hidden={clone}
            className="flex items-center gap-5 px-6 sm:gap-6 sm:px-7"
          >
            <span className="flex items-center gap-3 whitespace-nowrap">
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-80 sm:h-5 sm:w-5" />
              <span className="font-condensed text-[13px] font-semibold uppercase tracking-[0.2em] sm:text-[15px] sm:tracking-[0.24em]">
                {item.label}
              </span>
            </span>
            {/* Rotated square separator, the detail that reads premium */}
            <span
              className={`h-[6px] w-[6px] shrink-0 rotate-45 ${dotClass[tone]}`}
            />
          </li>
        );
      })}
    </>
  );
}

/** An always-moving USP strip. The track holds the list twice so -50% loops seamlessly. */
export function UspMarquee({
  items = heroUsps,
  tone = "navy",
  duration = 38,
  reverse,
}: UspMarqueeProps) {
  return (
    <div
      className={`marquee-host overflow-hidden py-4 sm:py-[18px] ${toneClass[tone]}`}
    >
      <ul
        className={`flex w-max items-center ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        <Track items={items} tone={tone} />
        <Track items={items} tone={tone} clone />
      </ul>
    </div>
  );
}
