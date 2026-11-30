"use client";

import { motion } from "framer-motion";

/**
 * A template remounts on every navigation, so this gives each route a short
 * rise-and-fade entrance instead of the content snapping into place.
 */
export default function Template({ children }: { children: React.ReactNode }) {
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
