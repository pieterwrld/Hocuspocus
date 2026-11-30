import { iconMap } from "@/components/Icons";
import { heroUsps, type UspItem } from "@/data/site";

type Tone = "navy" | "sand" | "forest";

const toneClass: Record<Tone, string> = {
  navy: "bg-navy text-ink-invert border-y border-line-dark",
  sand: "bg-sand text-ink border-y border-line",
  forest: "bg-forest text-ink-invert border-y border-line-dark",
};

interface UspMarqueeProps {
  items?: UspItem[];
  tone?: Tone;
  /** Seconds for one full pass. */
  duration?: number;
  reverse?: boolean;
}

function Track({ items, clone }: { items: UspItem[]; clone?: boolean }) {
  return (
    <>
      {items.map((item, i) => {
        const Icon = iconMap[item.icon];
        return (
          <li
            key={`${item.label}-${i}`}
            aria-hidden={clone}
            className="flex items-center gap-5 px-5"
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <Icon className="h-4 w-4 shrink-0 opacity-70" />
              <span className="text-[11px] uppercase tracking-[0.26em]">
                {item.label}
              </span>
            </span>
            {/* Rotated square separator — the detail that reads premium */}
            <span className="h-[5px] w-[5px] shrink-0 rotate-45 bg-camel-soft" />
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
    <div className={`marquee-host overflow-hidden py-3.5 ${toneClass[tone]}`}>
      <ul
        className={`flex w-max items-center ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        <Track items={items} />
        <Track items={items} clone />
      </ul>
    </div>
  );
}
