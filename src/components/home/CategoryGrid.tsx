"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Section, SectionHeader } from "@/components/Section";
import { categoryTiles } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export function CategoryGrid() {
  return (
    <Section tone="bone">
      <SectionHeader
        eyebrow="Categorieën"
        title="Shop per categorie"
        href="/collectie"
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
        {categoryTiles.map((tile, i) => (
          <motion.li
            key={tile.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration: 0.6,
              // Cap the stagger so the last rows do not crawl in.
              delay: Math.min(i % 6, 5) * 0.05,
              ease: EASE,
            }}
          >
            <Link href={`/collectie/${tile.slug}`} className="group block">
              {/* Category tiles are the one place rounded corners are allowed */}
              <div className="relative aspect-square overflow-hidden rounded-[20px] bg-sand">
                <Image
                  src={tile.image}
                  alt={tile.label}
                  fill
                  sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 640px) 31vw, 46vw"
                  className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/15 to-transparent" />
                <span className="absolute bottom-4 left-4 right-3 text-[10px] uppercase leading-tight tracking-[0.22em] text-ink-invert">
                  {tile.label}
                </span>
              </div>
            </Link>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}
