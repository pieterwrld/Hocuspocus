"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { dealConfig } from "@/data/products";
import { useCart } from "@/lib/cart";
import { CheckIcon } from "../Icons";

const EASE = [0.16, 1, 0.3, 1] as const;

interface DealMeterProps {
  /** "panel" is the full block; "inline" is the slim version for toasts. */
  variant?: "panel" | "inline";
  invert?: boolean;
  /** Off when the caller writes its own progress copy. */
  showLabel?: boolean;
}

/**
 * Four slots, one per garment in the current 4=3 block. The fourth flips to
 * gold and reads GRATIS the moment the free item is earned. Slots and copy
 * always stack, never sit side by side — that collision was the old bug.
 */
export function DealMeter({
  variant = "panel",
  invert,
  showLabel = true,
}: DealMeterProps) {
  const { deal } = useCart();
  const { buyQuantity } = dealConfig;

  const filledInBlock =
    deal.units === 0
      ? 0
      : deal.units % buyQuantity === 0
        ? buyQuantity
        : deal.units % buyQuantity;
  const complete = filledInBlock === buyQuantity;

  const inline = variant === "inline";
  const slotSize = inline ? "h-8" : "h-14 md:h-16";

  return (
    <div className={`flex w-full flex-col ${inline ? "gap-2" : "gap-4"}`}>
      <div className={`flex w-full ${inline ? "gap-1" : "gap-1.5"}`}>
        {Array.from({ length: buyQuantity }).map((_, i) => {
          const filled = i < filledInBlock;
          const isFreeSlot = i === buyQuantity - 1;
          const unlocked = isFreeSlot && complete;

          return (
            <motion.div
              key={i}
              animate={
                unlocked
                  ? { scale: [1, 1.12, 0.97, 1], rotate: [0, -3, 2, 0] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.75, ease: EASE }}
              className={`relative flex flex-1 items-center justify-center overflow-hidden border ${slotSize} ${
                unlocked
                  ? "border-camel bg-camel text-navy-deep"
                  : filled
                    ? "border-navy bg-navy text-ink-invert"
                    : invert
                      ? "border-ink-invert/25 bg-transparent text-ink-invert/40"
                      : "border-line-strong bg-transparent text-ink-muted"
              }`}
            >
              {unlocked && <span className="deal-shimmer absolute inset-0" />}

              <AnimatePresence mode="wait">
                {unlocked ? (
                  <motion.span
                    key="free"
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className={`relative font-medium uppercase tracking-[0.18em] ${
                      inline ? "text-[10px]" : "text-[11px] md:text-[13px]"
                    }`}
                  >
                    Gratis
                  </motion.span>
                ) : filled ? (
                  <motion.span
                    key="filled"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <CheckIcon className={inline ? "h-3.5 w-3.5" : "h-5 w-5"} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="empty"
                    className={`tabular ${inline ? "text-[11px]" : "text-[14px]"}`}
                  >
                    {i + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {showLabel && (
        <p
          className={`${inline ? "text-[11px] leading-snug" : "text-[13px]"} ${
            invert ? "text-ink-invert/75" : "text-ink-soft"
          }`}
        >
          {complete ? (
            <span className={invert ? "text-camel-soft" : "text-forest"}>
              Je 4e artikel is gratis, al verrekend.
            </span>
          ) : deal.units === 0 ? (
            <>Leg 4 artikelen in je mandje en betaal er maar 3.</>
          ) : (
            <>
              Nog{" "}
              <strong className="font-semibold">
                {deal.unitsToNextFree}{" "}
                {deal.unitsToNextFree === 1 ? "artikel" : "artikelen"}
              </strong>{" "}
              tot je gratis item.
            </>
          )}
        </p>
      )}
    </div>
  );
}

/** A one-shot burst of squares fired when a free item unlocks. */
export function DealCelebration() {
  const { celebration } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (celebration === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the burst is a timed one-shot, not state derived from props
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), 1900);
    return () => window.clearTimeout(id);
  }, [celebration]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={celebration}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center"
        >
          {Array.from({ length: 22 }).map((_, i) => {
            const angle = (i / 22) * Math.PI * 2;
            // Kept inside a 375px viewport so nothing flies off the edge.
            const distance = 110 + (i % 5) * 32;
            return (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                animate={{
                  x: Math.cos(angle) * distance,
                  y: Math.sin(angle) * distance + 60,
                  opacity: 0,
                  scale: 0.4,
                  rotate: (i % 2 ? 1 : -1) * 220,
                }}
                transition={{ duration: 1.1, ease: [0.22, 0.61, 0.36, 1] }}
                className={`absolute h-2 w-2 ${
                  i % 3 === 0 ? "bg-camel" : i % 3 === 1 ? "bg-forest-soft" : "bg-navy"
                }`}
              />
            );
          })}

          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mx-5 max-w-[320px] border border-camel bg-navy-deep px-6 py-5 text-center shadow-2xl"
          >
            <p className="eyebrow mb-2 text-camel-soft">4 Halen = 3 Betalen</p>
            <p className="h-display text-[clamp(22px,6vw,28px)] text-ink-invert">
              Je 4e artikel is gratis
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
