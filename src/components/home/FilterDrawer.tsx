"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { filterSizes } from "@/data/site";
import { CloseIcon } from "@/components/Icons";

export interface DealFilters {
  sizes: string[];
  brands: string[];
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
}

export const emptyFilters: DealFilters = {
  sizes: [],
  brands: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
};

export function countActiveFilters(f: DealFilters): number {
  return (
    f.sizes.length +
    f.brands.length +
    (f.minPrice ? 1 : 0) +
    (f.maxPrice ? 1 : 0) +
    (f.inStockOnly ? 1 : 0)
  );
}

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: DealFilters;
  onChange: (next: DealFilters) => void;
  onClear: () => void;
  brandCounts: { brand: string; count: number }[];
  resultCount: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function FilterDrawer({
  open,
  onClose,
  filters,
  onChange,
  onClear,
  brandCounts,
  resultCount,
}: FilterDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const toggleSize = (size: string) =>
    onChange({
      ...filters,
      sizes: filters.sizes.includes(size)
        ? filters.sizes.filter((s) => s !== size)
        : [...filters.sizes, size],
    });

  const toggleBrand = (brand: string) =>
    onChange({
      ...filters,
      brands: filters.brands.includes(brand)
        ? filters.brands.filter((b) => b !== brand)
        : [...filters.brands, brand],
    });

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[150]">
          <motion.button
            type="button"
            aria-label="Filters sluiten"
            className="absolute inset-0 h-full w-full cursor-default bg-navy-deep/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-ivory"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="text-[12px] uppercase tracking-[0.26em]">Filters</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Sluiten"
                className="flex h-11 w-11 items-center justify-center text-ink transition-colors duration-300 hover:text-forest"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-7">
              <fieldset className="mb-9">
                <legend className="eyebrow mb-4">Maat</legend>
                <div className="flex flex-wrap gap-2">
                  {filterSizes.map((size) => {
                    const active = filters.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSize(size)}
                        className={`min-w-11 border px-3 py-2 text-[11px] uppercase tracking-[0.18em] tabular transition-colors duration-300 ${
                          active
                            ? "border-navy bg-navy text-ink-invert"
                            : "border-line-strong text-ink hover:border-navy"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="mb-9">
                <legend className="eyebrow mb-4">Merk</legend>
                <ul className="flex flex-col">
                  {brandCounts.map(({ brand, count }) => {
                    const active = filters.brands.includes(brand);
                    return (
                      <li key={brand}>
                        <label className="flex cursor-pointer items-center justify-between gap-3 border-b border-line py-3">
                          <span className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 items-center justify-center border transition-colors duration-300 ${
                                active
                                  ? "border-navy bg-navy"
                                  : "border-line-strong bg-transparent"
                              }`}
                            >
                              {active && (
                                <svg
                                  viewBox="0 0 24 24"
                                  className="h-3 w-3 text-ink-invert"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={3}
                                >
                                  <path d="m5 12.5 4.5 4.5L19 7" />
                                </svg>
                              )}
                            </span>
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={active}
                              onChange={() => toggleBrand(brand)}
                            />
                            <span className="text-[11.5px] uppercase tracking-[0.18em]">
                              {brand}
                            </span>
                          </span>
                          <span className="tabular text-[11px] text-ink-muted">
                            {count}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>

              <fieldset className="mb-9">
                <legend className="eyebrow mb-4">Prijs</legend>
                <div className="flex items-center gap-3">
                  <label className="flex-1">
                    <span className="sr-only">Minimumprijs</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      placeholder="Min €"
                      value={filters.minPrice}
                      onChange={(e) =>
                        onChange({ ...filters, minPrice: e.target.value })
                      }
                      className="w-full border border-line-strong bg-transparent px-3 py-3 text-[12px] tabular outline-none transition-colors duration-300 placeholder:text-ink-muted focus:border-navy"
                    />
                  </label>
                  <span className="h-px w-3 bg-line-strong" aria-hidden="true" />
                  <label className="flex-1">
                    <span className="sr-only">Maximumprijs</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      placeholder="Max €"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        onChange({ ...filters, maxPrice: e.target.value })
                      }
                      className="w-full border border-line-strong bg-transparent px-3 py-3 text-[12px] tabular outline-none transition-colors duration-300 placeholder:text-ink-muted focus:border-navy"
                    />
                  </label>
                </div>
              </fieldset>

              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-line pt-6">
                <span className="text-[11.5px] uppercase tracking-[0.18em]">
                  Alleen op voorraad
                </span>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={filters.inStockOnly}
                  onChange={(e) =>
                    onChange({ ...filters, inStockOnly: e.target.checked })
                  }
                />
                <span
                  aria-hidden="true"
                  className={`relative h-6 w-12 shrink-0 border transition-colors duration-300 ${
                    filters.inStockOnly
                      ? "border-forest bg-forest"
                      : "border-line-strong bg-transparent"
                  }`}
                >
                  <span
                    className={`absolute top-[3px] h-[16px] w-[16px] transition-all duration-300 ${
                      filters.inStockOnly
                        ? "left-[27px] bg-ink-invert"
                        : "left-[3px] bg-line-strong"
                    }`}
                  />
                </span>
              </label>
            </div>

            <footer className="flex items-center gap-4 border-t border-line px-6 py-5">
              <button
                type="button"
                onClick={onClear}
                className="nav-link text-[11px] uppercase tracking-[0.26em] text-ink-soft"
              >
                Wis filters
              </button>
              <button
                type="button"
                onClick={onClose}
                className="pill pill-navy ml-auto flex-1 justify-center"
              >
                Toon {resultCount} producten
              </button>
            </footer>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
