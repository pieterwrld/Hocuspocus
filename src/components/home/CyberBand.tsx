"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDiagonal } from "@/components/Icons";
import { useMidnightCountdown } from "@/components/CountdownBar";

const UNITS = ["dagen", "uur", "min", "sec"] as const;

/**
 * The campaign band between the shop grid and the category index. Bigger than
 * the thin strip in the header: it carries the offer, the terms and a way in,
 * not only a clock.
 */
export function CyberBand() {
  const values = useMidnightCountdown();

  return (
    <section className="border-y border-ink/15 bg-camel text-ink">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex max-w-[1600px] flex-col gap-7 py-9 md:flex-row md:items-center md:justify-between md:gap-12 md:py-11"
        style={{ paddingInline: "var(--gut)" }}
      >
        <div className="min-w-0">
          <p className="font-condensed flex items-center gap-2.5 text-[10px] uppercase tracking-[0.3em] sm:text-[11px]">
            <span className="h-[6px] w-[6px] rotate-45 bg-ink" />
            Cyber December
          </p>

          <h2 className="h-display mt-3 text-[clamp(24px,3.6vw,42px)]">
            Tot 80% korting op de hele collectie
          </h2>

          <p className="mt-3 max-w-[56ch] text-[13px] leading-relaxed text-ink/70 sm:text-[14px]">
            4 halen = 3 betalen op alles, het goedkoopste artikel gaat er
            automatisch af. Gratis verzending vanaf € 100 en voor 17:00 besteld
            is morgen in huis.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-5 md:items-end">
          <div>
            <p className="font-condensed mb-2.5 text-[10px] uppercase tracking-[0.26em] text-ink/65 md:text-right">
              Eindigt over
            </p>
            <div className="flex items-stretch gap-2" role="timer" aria-live="off">
              {values.map((value, i) => (
                <div
                  key={UNITS[i]}
                  className="flex min-w-[58px] flex-1 flex-col items-center justify-center gap-1 bg-navy px-2 py-2.5 sm:min-w-[66px] sm:py-3"
                >
                  <span className="h-display tabular text-[22px] leading-none text-ink-invert sm:text-[26px]">
                    {value === null ? "--" : String(value).padStart(2, "0")}
                  </span>
                  <span className="font-condensed text-[9px] uppercase tracking-[0.18em] text-camel sm:text-[10px]">
                    {UNITS[i]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/collectie/80-sale"
            className="btn-block w-full justify-center !py-4 !text-[11px] sm:!text-[12px] md:w-auto md:!px-10"
          >
            Shop de sale
            <ArrowDiagonal className="h-2 w-2" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
