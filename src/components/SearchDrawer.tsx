"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCatalogue } from "@/lib/useCatalogue";
import { categoryTiles } from "@/data/site";
import { formatPrice } from "@/lib/cart";
import { CloseIcon, SearchIcon } from "./Icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const SUGGESTIONS = [
  "Winterjassen",
  "Moncler",
  "Trainingspakken",
  "Louis Vuitton",
  "Schoenen",
  "Hoodies",
];

export function SearchDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 350);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  // Only fetched once the drawer is actually opened.
  const products = useCatalogue(open);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categories.some((c) => c.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [query, products]);

  const matchedCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return categoryTiles
      .filter((c) => c.label.toLowerCase().includes(q))
      .slice(0, 4);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
            className="fixed inset-0 z-[65] bg-navy-deep/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed inset-x-0 top-0 z-[70] max-h-[90vh] overflow-y-auto bg-ivory"
            role="dialog"
            aria-modal="true"
            aria-label="Zoeken"
          >
            <div
              className="mx-auto max-w-[1100px] py-8 md:py-12"
              style={{ paddingInline: "var(--gut)" }}
            >
              <div className="mb-6 flex items-start justify-between gap-6">
                <div>
                  <p className="eyebrow mb-2">Zoeken</p>
                  <h2 className="h-display text-[clamp(24px,4vw,40px)]">
                    Zoek op onze site
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Sluiten"
                  className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center gap-3 border-b border-line-strong pb-3">
                <SearchIcon className="h-5 w-5 shrink-0 text-ink-muted" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Zoek op merk, product of categorie…"
                  className="w-full bg-transparent text-[16px] outline-none placeholder:text-ink-muted"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-[11px] uppercase tracking-[0.2em] text-ink-muted"
                  >
                    Wis
                  </button>
                )}
              </div>

              {query.trim().length < 2 ? (
                <div className="mt-8">
                  <p className="eyebrow mb-4">Populair</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="border border-line-strong px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors duration-500 hover:bg-navy hover:text-ink-invert"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-8">
                  {matchedCategories.length > 0 && (
                    <div className="mb-8">
                      <p className="eyebrow mb-3">Categorieën</p>
                      <div className="flex flex-wrap gap-2">
                        {matchedCategories.map((c) => (
                          <Link
                            key={c.slug}
                            href={`/collectie/${c.slug}`}
                            onClick={onClose}
                            className="border border-line-strong px-4 py-2 text-[11px] uppercase tracking-[0.2em] hover:bg-navy hover:text-ink-invert"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="eyebrow mb-4">
                    {results.length} {results.length === 1 ? "resultaat" : "resultaten"}
                  </p>

                  {results.length === 0 ? (
                    <p className="py-6 text-[15px] text-ink-soft">
                      Niets gevonden voor “{query}”. Probeer een merk of categorie.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[color:var(--color-line)] border-y border-line">
                      {results.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={onClose}
                            className="flex items-center gap-4 py-3 transition-colors hover:bg-sand/60"
                          >
                            <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-sand">
                              <Image
                                src={p.image}
                                alt=""
                                fill
                                sizes="56px"
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] uppercase tracking-[0.26em] text-ink-muted">
                                {p.brand}
                              </p>
                              <p className="truncate text-[12px] uppercase tracking-[0.14em]">
                                {p.name}
                              </p>
                            </div>
                            <span className="tabular shrink-0 text-[13px]">
                              {formatPrice(p.salePrice ?? p.regularPrice)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    href="/collectie"
                    onClick={onClose}
                    className="pill pill-outline mt-6"
                  >
                    Bekijk alles
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
