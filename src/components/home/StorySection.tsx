"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Section } from "@/components/Section";

const PILLARS = [
  { numeral: "I", title: "Premium kwaliteit", text: "Stuk voor stuk gecontroleerd voordat het de deur uit gaat." },
  { numeral: "II", title: "Binnen 2 dagen thuis", text: "Voor 17:00 besteld, binnen 1 à 2 werkdagen in huis." },
  { numeral: "III", title: "1150+ tevreden klanten", text: "Beoordeeld met een 4,9 op Trustpilot." },
];

export function StorySection() {
  return (
    <Section tone="navy" large>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-[3/4] overflow-hidden bg-navy-soft"
        >
          <motion.div
            initial={{ scale: 1.14 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute inset-0"
          >
            <Image
              src="https://d8j0ntlcm91z4.cloudfront.net/user_39WeBHpArgwqAA6KWPPrgy2ftwr/hf_20261201_213845_ac87aee9-f162-4b42-b209-6d9b223c9365.png"
              alt="HOODFASH collectie"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
              unoptimized
            />
          </motion.div>
        </motion.div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-5">
            <p className="eyebrow text-ink-invert/60">The story of Hoodfash</p>
            <h2 className="h-display text-[clamp(30px,4.6vw,56px)]">
              Fashion met karakter
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-invert/70">
              HoodFash is gemaakt voor mensen die op willen vallen met stijl, luxe
              en een sterke uitstraling. Kleding die direct laat zien wie je bent.
            </p>
          </div>

          <ul className="flex flex-col border-t border-line-dark">
            {PILLARS.map((pillar) => (
              <li
                key={pillar.numeral}
                className="flex items-baseline gap-6 border-b border-line-dark py-5"
              >
                <span className="font-[family-name:var(--font-playfair)] text-[26px] leading-none text-camel-soft">
                  {pillar.numeral}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-[0.26em]">
                    {pillar.title}
                  </span>
                  <span className="text-[13.5px] text-ink-invert/60">
                    {pillar.text}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <Link href="/over-ons" className="pill pill-light self-start">
            Over ons
          </Link>
        </div>
      </div>
    </Section>
  );
}
