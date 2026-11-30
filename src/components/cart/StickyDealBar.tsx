"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { formatPrice, useCart } from "@/lib/cart";
import { DealMeter } from "./DealMeter";

/** Rides along the bottom once there is something in the basket. */
export function StickyDealBar() {
  const { count, total, deal } = useCart();
  const pathname = usePathname();

  const hidden = count === 0 || pathname === "/cart";

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line-dark bg-navy-deep/95 backdrop-blur-md"
        >
          <div
            className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-3 py-3"
            style={{ paddingInline: "var(--gut)" }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <DealMeter variant="inline" invert />
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <div className="text-right">
                <p className="text-[9.5px] uppercase tracking-[0.24em] text-ink-invert/55">
                  {count} {count === 1 ? "artikel" : "artikelen"}
                </p>
                <p className="tabular text-[15px] font-medium text-ink-invert">
                  {formatPrice(total)}
                </p>
              </div>

              <Link
                href="/cart"
                className="pill pill-light !px-6 !py-3 !text-[10px]"
              >
                Bekijk mandje
              </Link>
            </div>

            {deal.dealSavings > 0 && (
              <p className="w-full text-[11px] text-camel-soft">
                Je bespaart {formatPrice(deal.dealSavings)} met 4 Halen = 3 Betalen.
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
