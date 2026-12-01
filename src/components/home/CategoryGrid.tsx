"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Section, SectionHeader } from "@/components/Section";
import { categoryTiles, imageForHref, type CategoryTile } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A dense index rather than a showcase. Each category is a short row with a
 * small photo beside its name, so the whole catalogue fits on screen at once
 * and the carousel it used to need is gone.
 */
export function CategoryGrid() {
  return (
    <Section tone="bone">
      <SectionHeader title="Shop per categorie" href="/collectie" />

      <motion.ul
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: EASE }}
        // A one pixel gap over a hairline background draws the dividers
        // between every row and column in one go.
        className="grid grid-cols-2 gap-px bg-[color:var(--color-line)] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {categoryTiles.map((tile) => (
          <CategoryRow key={tile.slug} tile={tile} />
        ))}
      </motion.ul>
    </Section>
  );
}

function CategoryRow({ tile }: { tile: CategoryTile }) {
  const src = tile.image || imageForHref(`/collectie/${tile.slug}`);

  return (
    <li className="bg-bone">
      <Link
        href={`/collectie/${tile.slug}`}
        className="group flex min-h-16 items-center gap-2.5 p-2 sm:gap-3.5 sm:p-3"
      >
        <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-[12px] border border-line bg-sand transition-colors duration-500 group-hover:border-line-strong sm:h-16 sm:w-16">
          {src && (
            <Image
              src={src}
              alt=""
              fill
              sizes="64px"
              unoptimized
              className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
            />
          )}
        </span>

        {/* Two columns on a narrow phone leave little room and Dutch category
            names run long, so the label hyphenates (the document is lang="nl")
            and only breaks mid-word as a last resort, rather than widening
            the page. */}
        <span className="min-w-0 hyphens-auto break-words text-[11px] uppercase leading-tight tracking-[0.04em] transition-colors duration-300 group-hover:text-forest sm:text-[12px] sm:tracking-[0.14em]">
          {tile.label}
        </span>
      </Link>
    </li>
  );
}
