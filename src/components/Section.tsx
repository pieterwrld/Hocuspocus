"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { ArrowDiagonal } from "./Icons";

const EASE = [0.16, 1, 0.3, 1] as const;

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
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ staggerChildren: 0.08 }}
      className={`mb-10 flex flex-col gap-5 md:mb-14 ${
        centered
          ? "items-center text-center"
          : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={`flex flex-col gap-3 ${centered ? "items-center" : ""}`}>
        {eyebrow && (
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.7, ease: EASE }}
            className={`eyebrow ${invert ? "text-ink-invert/60" : "text-ink-muted"}`}
          >
            {eyebrow}
          </motion.p>
        )}

        {/* The heading rises out of a mask, echoing the hero */}
        <h2 className="h-display overflow-hidden text-[clamp(28px,4.4vw,52px)]">
          <motion.span
            variants={{
              hidden: { y: "105%" },
              show: { y: "0%" },
            }}
            transition={{ duration: 1, ease: EASE }}
            className="block"
          >
            {title}
          </motion.span>
        </h2>

        {intro && (
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.7, ease: EASE }}
            className={`max-w-[52ch] text-[15px] ${
              invert ? "text-ink-invert/70" : "text-ink-soft"
            }`}
          >
            {intro}
          </motion.p>
        )}
      </div>

      {href && (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.7, ease: EASE }}
          className="shrink-0"
        >
          <Link
            href={href}
            className={`nav-link inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] ${
              invert ? "text-ink-invert" : "text-ink"
            }`}
          >
            {linkLabel}
            <ArrowDiagonal className="h-2 w-2" />
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
}
