"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Section, SectionHeader } from "@/components/Section";
import { StarIcon } from "@/components/Icons";
import { siteConfig, trustpilotReviews } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Trustpilot renders its stars as filled green squares, not outlines. */
function Stars({ size = 14 }: { size?: number }) {
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className="flex items-center justify-center bg-trustpilot"
          style={{ width: size + 6, height: size + 6 }}
        >
          <StarIcon className="text-ivory" style={{ width: size, height: size }} />
        </span>
      ))}
    </div>
  );
}

const INITIAL = 6;

export function Trustpilot() {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? trustpilotReviews : trustpilotReviews.slice(0, INITIAL);
  const score = siteConfig.trustpilotScore.toFixed(1).replace(".", ",");

  return (
    <Section tone="ivory" large>
      <SectionHeader
        eyebrow="Trustpilot"
        title="Wat klanten zeggen"
        intro="Ervaringen van mensen die eerder bij ons bestelden."
      />

      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <a
          href={siteConfig.trustpilotUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col gap-6 border border-line bg-bone p-7 transition-colors duration-500 hover:border-line-strong sm:p-9 lg:sticky lg:top-28 lg:self-start"
        >
          <div className="flex items-end gap-3">
            <span className="h-display text-[clamp(56px,9vw,88px)] leading-none">
              {score}
            </span>
            <span className="pb-2 text-[11px] uppercase tracking-[0.26em] text-ink-muted">
              van de 5
            </span>
          </div>

          <Stars size={16} />

          <p className="text-[14px] text-ink-soft">
            <span className="font-medium text-ink">Uitstekend</span> · gebaseerd op{" "}
            <span className="tabular">{siteConfig.trustpilotReviews}</span> reviews
          </p>

          <div className="border-t border-line pt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.trustpilotLogo}
              alt="Trustpilot"
              width={132}
              height={32}
              className="h-7 w-auto"
            />
          </div>

          <span className="pill pill-outline w-full">
            Bekijk alle reviews op Trustpilot
          </span>
        </a>

        <div className="flex flex-col gap-8">
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
            {visible.map((review, i) => (
              <motion.figure
                key={review.author + review.date}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(i, 5) * 0.07,
                  ease: EASE,
                }}
                className="flex flex-col gap-4 bg-ivory p-6 sm:p-7"
              >
                <Stars size={11} />
                <blockquote className="flex-1 text-[14.5px] leading-relaxed text-ink-soft">
                  {review.body}
                </blockquote>
                <figcaption className="border-t border-line pt-4 text-[10px] uppercase tracking-[0.26em] text-ink-muted">
                  <span className="text-ink">{review.author}</span> · {review.date}
                </figcaption>
              </motion.figure>
            ))}
          </div>

          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-ink-muted">
              Een selectie uit onze reviews op Trustpilot.
            </p>
            {!expanded && trustpilotReviews.length > INITIAL && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="pill pill-outline"
              >
                Toon meer reviews
              </button>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
