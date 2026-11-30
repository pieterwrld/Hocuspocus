"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/lib/cart";

/**
 * Arcs the product image from the card it was added on into the cart icon.
 * Rendered in a portal so it floats above every section and sticky bar.
 */
export function FlyToCart() {
  const { flying, clearFlying, cartIconRef } = useCart();
  const [mounted, setMounted] = useState(false);
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists once the document is mounted
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!flying) return;
    const rect = cartIconRef.current?.getBoundingClientRect();
    setTarget(
      rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: window.innerWidth - 40, y: 40 }
    );
  }, [flying, cartIconRef]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {flying && target && (
        <motion.div
          key={flying.key}
          className="pointer-events-none fixed z-[200]"
          initial={{
            left: flying.from.x,
            top: flying.from.y,
            width: flying.from.width,
            height: flying.from.height,
            opacity: 1,
            borderRadius: 2,
          }}
          animate={{
            // Two-stage keyframes give the arc: lift and swell, then dive in.
            left: [
              flying.from.x,
              flying.from.x + (target.x - flying.from.x) * 0.55,
              target.x - 22,
            ],
            top: [
              flying.from.y,
              flying.from.y - Math.max(70, flying.from.height * 0.5),
              target.y - 22,
            ],
            width: [flying.from.width, flying.from.width * 0.62, 44],
            height: [flying.from.height, flying.from.height * 0.62, 44],
            opacity: [1, 1, 0.2],
            borderRadius: [2, 20, 999],
            rotate: [0, -8, 14],
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.95,
            times: [0, 0.45, 1],
            ease: [0.16, 1, 0.3, 1],
          }}
          onAnimationComplete={clearFlying}
        >
          <div className="relative h-full w-full overflow-hidden bg-sand shadow-2xl">
            <Image
              src={flying.image}
              alt=""
              fill
              sizes="200px"
              className="object-cover"
              unoptimized
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
