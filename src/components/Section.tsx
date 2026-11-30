import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDiagonal } from "./Icons";

type Tone = "bone" | "ivory" | "sand" | "navy" | "forest";

const toneClass: Record<Tone, string> = {
  bone: "bg-bone text-ink",
  ivory: "bg-ivory text-ink",
  sand: "bg-sand text-ink",
  navy: "bg-navy text-ink-invert",
  forest: "bg-forest text-ink-invert",
};

interface SectionProps {
  children: ReactNode;
  tone?: Tone;
  large?: boolean;
  /** Let the content run edge-to-edge instead of inside the page gutter. */
  bleed?: boolean;
  className?: string;
  id?: string;
}

/** Every section shares one vertical rhythm and one gutter. */
export function Section({
  children,
  tone = "bone",
  large,
  bleed,
  className = "",
  id,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`${toneClass[tone]} ${className}`}
      style={{ paddingBlock: large ? "var(--section-y-lg)" : "var(--section-y)" }}
    >
      <div
        className="mx-auto w-full max-w-[1600px]"
        style={bleed ? undefined : { paddingInline: "var(--gut)" }}
      >
        {children}
      </div>
    </section>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  intro?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  invert?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  href,
  linkLabel = "Bekijk alles",
  align = "left",
  invert,
}: SectionHeaderProps) {
  const centered = align === "center";
  return (
    <div
      className={`mb-10 flex flex-col gap-5 md:mb-14 ${
        centered
          ? "items-center text-center"
          : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={`flex flex-col gap-3 ${centered ? "items-center" : ""}`}>
        {eyebrow && (
          <p
            className={`eyebrow ${invert ? "text-ink-invert/60" : "text-ink-muted"}`}
          >
            {eyebrow}
          </p>
        )}
        <h2 className="h-display text-[clamp(28px,4.4vw,52px)]">{title}</h2>
        {intro && (
          <p
            className={`max-w-[52ch] text-[15px] ${
              invert ? "text-ink-invert/70" : "text-ink-soft"
            }`}
          >
            {intro}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className={`nav-link inline-flex shrink-0 items-center gap-2 text-[11px] uppercase tracking-[0.26em] ${
            invert ? "text-ink-invert" : "text-ink"
          }`}
        >
          {linkLabel}
          <ArrowDiagonal className="h-2 w-2" />
        </Link>
      )}
    </div>
  );
}
