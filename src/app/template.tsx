"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

/**
 * A template remounts on every navigation, so this gives each route a short
 * rise-and-fade entrance instead of the content snapping into place.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // `html { scroll-behavior: smooth }` turns Next's own jump to the top into
  // an animation that the entrance transition below interrupts, which left
  // every new page part-scrolled. Put it at the top before paint instead.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
