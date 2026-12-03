"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Section } from "@/components/Section";
import { ProductCard } from "@/components/ProductCard";
import { ChevronDown } from "@/components/Icons";
import {
  products as bundled,
  type Product,
} from "@/data/products";
import { dealGroups } from "@/data/site";

const PER_TAB = 8;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Category slugs on products are coarser than the group slugs, so match on prefix too. */
function inGroup(product: Product, matches: string[]): boolean {
  if (matches.length === 0) return true;
  return product.categories.some((category) => {
    const slug = slugify(category);
    return matches.some(
      (m) => m === slug || m.startsWith(`${slug}-`) || slug.startsWith(`${m}-`)
    );
  });
}

/** Keeps a tab populated even when its merchandising label is thin. */
function topUp(list: Product[], pool: Product[]): Product[] {
  if (list.length >= PER_TAB) return list.slice(0, PER_TAB);
  const seen = new Set(list.map((p) => p.id));
  const filler = pool.filter((p) => !seen.has(p.id));
  return [...list, ...filler].slice(0, PER_TAB);
}

const TABS = [
  { id: "nieuw", label: "Nieuw", href: "/collectie/nieuw" },
  { id: "bestsellers", label: "Bestsellers", href: "/collectie/best-verkocht" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function TabbedRail({
  catalogue,
  bestsellerIds = [],
}: {
  catalogue?: Product[];
  /** Product ids, best selling first, from the last thirty days. */
  bestsellerIds?: number[];
}) {
  const products = catalogue ?? bundled;
  const rank = useMemo(
    () => new Map(bestsellerIds.map((id, i) => [id, i])),
    [bestsellerIds]
  );
  const [active, setActive] = useState<TabId>("nieuw");
  const [group, setGroup] = useState("alle");

  const shown = useMemo(() => {
    const matches = dealGroups.find((g) => g.slug === group)?.matches ?? [];
    const pool = products.filter((p) => inGroup(p, matches));

    // getNewProducts already caps at eight, so sorting it would only reshuffle
    // the same rows. Take the newest from the whole catalogue instead: plenty
    // of items carry both labels and the two tabs need to look different.
    if (active === "nieuw") {
      const newest = pool
        .filter((p) => p.categories.includes("NIEUW"))
        .sort((a, b) => b.id - a.id);
      return topUp(newest, pool);
    }

    /**
     * Bestsellers means what sold, not what is labelled.
     *
     * This tab used to filter on the "BEST VERKOCHT" category, which
     * sits on 420 of the 458 products — very nearly the whole shop. So
     * it showed almost everything, in catalogue order, and looked
     * nothing like a bestseller list. The same football shirt led both
     * tabs.
     *
     * The shop's own thirty-day sales report is already fetched for the
     * grid below; this uses it too. When the report has nothing to say —
     * no key, or the shop refused the request — it falls back to the
     * label, which is at least a merchandising opinion rather than an
     * alphabet.
     */
    const sold = pool
      .filter((p) => rank.has(p.id))
      .sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));

    if (sold.length > 0) return topUp(sold, pool);

    return topUp(
      pool.filter((p) => p.categories.includes("BEST VERKOCHT")),
      pool
    );
  }, [active, group, products, rank]);

  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <Section tone="bone">
      <div className="mb-9 flex flex-col gap-4 md:mb-12 md:flex-row md:items-center md:justify-between">
        {/* Heavy condensed caps in a black box: unmissable, never faint */}
        <div
          role="tablist"
          aria-label="Nieuw of bestsellers"
          className="flex w-full border-2 border-navy md:w-auto"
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
                className={`font-condensed relative flex-1 whitespace-nowrap px-6 py-3.5 text-[17px] font-bold uppercase leading-none tracking-[0.1em] transition-colors duration-300 md:flex-none md:px-10 md:py-4 md:text-[22px] ${
                  selected
                    ? "bg-navy text-ink-invert"
                    : "bg-bone text-ink hover:bg-sand"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* The filter carries the same weight, so the pair reads as one set */}
        <div className="flex w-full items-stretch border-2 border-navy md:w-auto">
          <span className="font-condensed flex shrink-0 items-center bg-navy px-4 text-[11px] font-bold uppercase tracking-[0.22em] text-ink-invert">
            Filter
          </span>
          <label className="relative flex min-w-0 flex-1 items-center md:min-w-[210px]">
            <span className="sr-only">Filter op categorie</span>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="font-condensed w-full min-w-0 cursor-pointer appearance-none truncate bg-bone py-3.5 pl-4 pr-10 text-[13px] font-bold uppercase tracking-[0.16em] text-ink outline-none"
            >
              {dealGroups.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.slug === "alle" ? "Alle categorieën" : g.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 h-3.5 w-3.5" />
          </label>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${active}-${group}`}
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

      {shown.length === 0 && (
        <p className="border border-line py-16 text-center text-[14px] text-ink-soft">
          Geen producten in deze categorie.
        </p>
      )}

      <div className="mt-12 flex justify-center">
        <Link href={tab.href} className="pill pill-outline">
          Bekijk alles
        </Link>
      </div>
    </Section>
  );
}
