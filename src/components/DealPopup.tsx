"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CloseIcon } from "./Icons";
import { DealMeter } from "./cart/DealMeter";
import { useCartDrawer } from "./cart/CartDrawer";
import { useCart } from "@/lib/cart";

const STORAGE_KEY = "hoodfash-deal-popup";
const DELAY_MS = 8000;
const SCROLL_TRIGGER = 0.5;
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Introduces the 4=3 promotion once per visitor, on whichever comes first:
 * eight seconds, or passing halfway down the page. Dismissal is remembered,
 * so it never nags a returning reader.
 */
export function DealPopup() {
  const pathname = usePathname();
  const { deal } = useCart();
  const { open: drawerOpen } = useCartDrawer();
  const reduced = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [armed, setArmed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists once the document is mounted
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (pathname === "/cart") return;

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      // A blocked store just means we may offer it again later.
    }
    if (dismissed) return;

    let fired = false;
    const stop = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    const show = () => {
      if (fired) return;
      fired = true;
      setArmed(true);
      stop();
    };
    const onScroll = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight;
      if (travel > 0 && window.scrollY / travel > SCROLL_TRIGGER) show();
    };

    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    return stop;
  }, [pathname]);

  // Step aside for the cart drawer rather than stacking two panels.
  const visible = armed && !drawerOpen && pathname !== "/cart";

  const dismiss = () => {
    setArmed(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Not remembering is better than throwing.
    }
  };

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const focus = window.setTimeout(() => closeRef.current?.focus(), 240);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(focus);
    };
  }, [visible]);

  if (!mounted) return null;

  const started = deal.unitsToNextFree < 4;

  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={dismiss}
            className="fixed inset-0 z-[88] bg-navy-deep/55 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="4 Halen = 3 Betalen"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: reduced ? 0.2 : 0.5, ease: EASE }}
            className="fixed left-1/2 top-1/2 z-[90] w-[min(440px,100%-24px)] -translate-x-1/2 -translate-y-1/2 border border-line-strong bg-bone"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={dismiss}
              aria-label="Sluiten"
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-ink-muted transition-colors hover:text-ink"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <div className="px-6 pb-7 pt-8 sm:px-8">
              <p className="mb-4 inline-block bg-camel px-2.5 py-1.5 text-[10px] uppercase tracking-[0.24em] text-navy">
                Cyber December
              </p>

              <p className="h-display text-[clamp(44px,13vw,64px)] leading-[0.85]">
                4 <span className="text-camel">=</span> 3
              </p>

              <h2 className="h-display mt-3 text-[clamp(20px,5vw,26px)]">
                Vier halen, drie betalen
              </h2>

              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                Koop 4 artikelen en betaal er maar 3. Het goedkoopste artikel
                gaat er automatisch af, zonder code.
              </p>

              {started && (
                <div className="mt-6 border border-line bg-ivory p-4">
                  <DealMeter variant="inline" showLabel={false} />
                  <p className="mt-2.5 text-[12px] text-ink-soft">
                    Nog{" "}
                    <strong className="font-semibold text-ink">
                      {deal.unitsToNextFree}
                    </strong>{" "}
                    {deal.unitsToNextFree === 1 ? "artikel" : "artikelen"} tot je
                    4e gratis.
                  </p>
                </div>
              )}

              <Link
                href="/collectie"
                onClick={dismiss}
                className="btn-block mt-7 w-full"
              >
                Shop de collectie
              </Link>

              <button
                type="button"
                onClick={dismiss}
                className="mt-1 flex h-11 w-full items-center justify-center text-[11px] uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-ink"
              >
                Nee, bedankt
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
