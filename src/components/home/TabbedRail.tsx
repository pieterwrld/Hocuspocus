"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Section } from "@/components/Section";
import { ProductCard } from "@/components/ProductCard";
import {
  getFeaturedProducts,
  products,
  type Product,
} from "@/data/products";

const PER_TAB = 8;

/** Keeps a tab populated even when its merchandising label is thin. */
function topUp(list: Product[]): Product[] {
  if (list.length >= PER_TAB) return list.slice(0, PER_TAB);
  const seen = new Set(list.map((p) => p.id));
  const filler = products.filter((p) => !seen.has(p.id));
  return [...list, ...filler].slice(0, PER_TAB);
}

const TABS = [
  { id: "nieuw", label: "Nieuw", href: "/collectie/nieuw" },
  { id: "bestsellers", label: "Bestsellers", href: "/collectie/best-verkocht" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function TabbedRail() {
  const [active, setActive] = useState<TabId>("nieuw");

  // getNewProducts already caps at eight, so sorting it would only reshuffle
  // the same rows. Take the newest from the whole catalogue instead: plenty of
  // items carry both labels and the two tabs need to look different.
  const newest = products
    .filter((p) => p.categories.includes("NIEUW"))
    .sort((a, b) => b.id - a.id);

  const sets: Record<TabId, Product[]> = {
    nieuw: topUp(newest),
    bestsellers: topUp(getFeaturedProducts()),
  };

  const shown = sets[active];
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <Section tone="bone">
      {/* Plain labels with an underline, the way the shop already does it */}
      <div
        role="tablist"
        aria-label="Nieuw of bestsellers"
        className="mb-9 flex items-center justify-center gap-8 md:mb-12 md:gap-12"
      >
        {TABS.map((t) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setActive(t.id)}
              className="relative flex h-11 items-center text-[13px] uppercase tracking-[0.22em] transition-colors duration-300 md:text-[15px]"
            >
              <span className={selected ? "text-ink" : "text-ink-muted"}>
                {t.label}
              </span>
              {selected && (
                <motion.span
                  layoutId="tabbed-rail-underline"
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-0 bottom-1.5 h-[2px] bg-ink"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 lg:gap-x-8"
        >
          {shown.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </motion.div>
      </AnimatePresence>

      <div className="mt-12 flex justify-center">
        <Link href={tab.href} className="pill pill-outline">
          Bekijk alles
        </Link>
      </div>
    </Section>
  );
}
