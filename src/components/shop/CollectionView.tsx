"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/data/products";
import { filterSizes, sortOptions, type SortValue } from "@/data/site";
import { ProductCard } from "@/components/ProductCard";
import { CheckIcon, CloseIcon, FilterIcon } from "@/components/Icons";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const priceOf = (p: Product) => p.salePrice ?? p.regularPrice;

const PAGE_SIZE = 24;

interface CollectionViewProps {
  products: Product[];
  title: string;
  /** Pre-selects a brand; the `?merk=` query does the same thing. */
  initialBrand?: string;
  /** Pre-selects a sort order; defaults to "featured". */
  initialSort?: SortValue;
}

export function CollectionView({
  products,
  title,
  initialBrand,
  initialSort = "featured",
}: CollectionViewProps) {
  const searchParams = useSearchParams();

  const brandFacets = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
  }, [products]);

  const availableSizes = useMemo(() => {
    const present = new Set(products.flatMap((p) => p.sizes));
    return filterSizes.filter((size) => present.has(size));
  }, [products]);

  const seedBrand = initialBrand ?? searchParams.get("merk");
  const [brands, setBrands] = useState<string[]>(() => {
    if (!seedBrand) return [];
    const match = brandFacets.find(
      (f) => slugify(f.brand) === slugify(seedBrand)
    );
    return match ? [match.brand] : [];
  });

  const [sizes, setSizes] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortValue>(initialSort);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(() => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);

    const result = products.filter((p) => {
      if (brands.length && !brands.includes(p.brand)) return false;
      if (sizes.length && !p.sizes.some((s) => sizes.includes(s))) return false;
      if (inStockOnly && !p.inStock) return false;
      const price = priceOf(p);
      if (min !== null && !Number.isNaN(min) && price < min) return false;
      if (max !== null && !Number.isNaN(max) && price > max) return false;
      return true;
    });

    switch (sort) {
      case "newest":
        return [...result].sort((a, b) => b.id - a.id);
      case "price-asc":
        return [...result].sort((a, b) => priceOf(a) - priceOf(b));
      case "price-desc":
        return [...result].sort((a, b) => priceOf(b) - priceOf(a));
      case "title":
        return [...result].sort((a, b) => a.name.localeCompare(b.name, "nl"));
      default:
        /**
         * The widest choice first: a coat you can still get in six sizes
         * is worth more of the page than one down to its last XXL. Sold
         * out items sink, and within an equal run the shop's own order
         * decides, so this never shuffles for the sake of it.
         */
        return [...result].sort((a, b) => {
          const left = a.inStock ? a.sizes.length : -1;
          const right = b.inStock ? b.sizes.length : -1;
          return right - left;
        });
    }
  }, [products, brands, sizes, inStockOnly, minPrice, maxPrice, sort]);

  // Changing any filter drops back to the first page, adjusted during render
  // rather than in an effect so it never costs an extra commit.
  const filterSignature = `${brands.join()}|${sizes.join()}|${inStockOnly}|${minPrice}|${maxPrice}|${sort}`;
  const [seenSignature, setSeenSignature] = useState(filterSignature);
  if (filterSignature !== seenSignature) {
    setSeenSignature(filterSignature);
    setVisible(PAGE_SIZE);
  }

  // Escape closes the drawer and the page behind it stays put while it is open
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const clearAll = () => {
    setBrands([]);
    setSizes([]);
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
  };

  const toggle = (
    value: string,
    list: string[],
    setList: (next: string[]) => void
  ) =>
    setList(
      list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
    );

  const activeChips = [
    ...brands.map((b) => ({
      key: `brand-${b}`,
      label: b,
      clear: () => setBrands((c) => c.filter((v) => v !== b)),
    })),
    ...sizes.map((s) => ({
      key: `size-${s}`,
      label: `Maat ${s}`,
      clear: () => setSizes((c) => c.filter((v) => v !== s)),
    })),
    ...(inStockOnly
      ? [
          {
            key: "stock",
            label: "Op voorraad",
            clear: () => setInStockOnly(false),
          },
        ]
      : []),
    ...(minPrice || maxPrice
      ? [
          {
            key: "price",
            label: `€ ${minPrice || 0} – € ${maxPrice || "∞"}`,
            clear: () => {
              setMinPrice("");
              setMaxPrice("");
            },
          },
        ]
      : []),
  ];

  const shown = filtered.slice(0, visible);

  /**
   * Loads the next batch when the foot of the list comes into view.
   * `rootMargin` starts it a screen early, so the next row is usually
   * there before you arrive at the gap.
   */
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible((v) => Math.min(v + PAGE_SIZE, filtered.length));
        }
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [filtered.length, visible]);

  return (
    <>
      {/* Sticky controls ride just under the fixed header */}
      <div className="sticky top-[var(--hdr-stack)] z-30 border-b border-line bg-ivory/90 backdrop-blur-md">
        {/* The controls used to sit alone against the right edge with the
            whole left half empty, because the product count that once
            balanced them was taken out. The collection's name fills that
            side now, which is also what you want to see once the hero has
            scrolled away. */}
        <div
          className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 py-3.5"
          style={{ paddingInline: "var(--gut)" }}
        >
          <p className="font-condensed min-w-0 truncate text-[13px] font-bold uppercase tracking-[0.16em] sm:text-[15px]">
            {title}
          </p>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="font-condensed flex items-center gap-2 border border-line-strong px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.16em] transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-ink-invert"
            >
              <FilterIcon className="h-4 w-4" />
              Filters
              {activeChips.length > 0 && (
                <span className="tabular bg-camel px-1.5 text-[10px] text-ink-invert">
                  {activeChips.length}
                </span>
              )}
            </button>

            <label className="flex items-center gap-2 border border-line-strong py-[3px] pl-3 pr-1">
              {/* Named, because "Aanbevolen" on its own reads as a label
                  rather than as the thing you can change. */}
              <span className="font-condensed hidden shrink-0 text-[11.5px] font-bold uppercase tracking-[0.16em] text-ink-muted sm:block">
                Sorteer
              </span>
              <span className="sr-only">Sorteren</span>
              {/* A select sizes itself to its longest option, so it needs an
                  explicit floor to stop it widening the sticky bar on mobile. */}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortValue)}
                className="font-condensed min-w-0 cursor-pointer truncate border-0 bg-transparent py-[7px] pr-1 text-[11.5px] font-bold uppercase tracking-[0.14em] outline-none focus-visible:text-forest"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div
        className="mx-auto w-full max-w-[1600px] py-10 md:py-14"
        style={{ paddingInline: "var(--gut)" }}
      >
        <h2 className="sr-only">{title}</h2>

        {activeChips.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="flex items-center gap-2 border border-line-strong px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 hover:border-clay hover:text-clay"
              >
                {chip.label}
                <CloseIcon className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="nav-link ml-2 text-[10px] uppercase tracking-[0.22em] text-ink-muted"
            >
              Wis alles
            </button>
          </div>
        )}

        {shown.length === 0 ? (
          <div className="border border-line bg-ivory px-6 py-20 text-center">
            <p className="eyebrow">Geen resultaten</p>
            <p className="mx-auto mt-4 max-w-[40ch] text-[15px] text-ink-soft">
              Geen producten gevonden met deze filters. Probeer een andere maat,
              een ander merk of een ruimer prijsbereik.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="pill pill-outline mt-8"
            >
              Wis filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 xl:grid-cols-4">
              {shown.map((product, i) => (
                <ProductCard
                  key={`${product.id}-${product.slug}`}
                  product={product}
                  index={i % PAGE_SIZE}
                  priority={i < 4}
                />
              ))}
            </div>

            {/* The rest arrives as you reach it. Four hundred cards
                rendered at once is a page that stutters on a phone, and
                a button that has to be pressed thirty-eight times is
                not browsing either. */}
            {visible < filtered.length && (
              <div
                ref={sentinelRef}
                className="mt-14 flex flex-col items-center gap-3 py-6"
              >
                <span
                  aria-hidden
                  className="h-5 w-5 animate-spin rounded-full border-2 border-line-strong border-t-navy"
                />
                <p
                  aria-live="polite"
                  className="text-[11px] uppercase tracking-[0.26em] text-ink-muted"
                >
                  <span className="tabular">{shown.length}</span> van{" "}
                  <span className="tabular">{filtered.length}</span>
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-navy-deep/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-ivory"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between border-b border-line px-6 py-5">
                <h3 className="h-display text-[22px]">Filters</h3>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Filters sluiten"
                  className="p-2 transition-colors duration-300 hover:text-forest"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-7">
                {availableSizes.length > 0 && (
                  <fieldset className="mb-10">
                    <legend className="eyebrow mb-4">Maat</legend>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size) => {
                        const active = sizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggle(size, sizes, setSizes)}
                            className={`tabular min-w-11 border px-3 py-2 text-[11px] transition-colors duration-300 ${
                              active
                                ? "border-navy bg-navy text-ink-invert"
                                : "border-line-strong hover:border-navy"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                <fieldset className="mb-10">
                  <legend className="eyebrow mb-4">Merk</legend>
                  <ul className="flex flex-col">
                    {brandFacets.map(({ brand, count }) => {
                      const active = brands.includes(brand);
                      return (
                        <li key={brand}>
                          <button
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggle(brand, brands, setBrands)}
                            className="flex w-full items-center gap-3 border-b border-line py-3 text-left transition-colors duration-300 hover:text-forest"
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-300 ${
                                active
                                  ? "border-navy bg-navy text-ink-invert"
                                  : "border-line-strong"
                              }`}
                            >
                              {active && <CheckIcon className="h-3 w-3" />}
                            </span>
                            <span className="flex-1 text-[12px] uppercase tracking-[0.16em]">
                              {brand}
                            </span>
                            <span className="tabular text-[11px] text-ink-muted">
                              {count}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>

                <fieldset className="mb-10">
                  <legend className="eyebrow mb-4">Prijs</legend>
                  <div className="flex items-center gap-3">
                    <label className="flex-1">
                      <span className="sr-only">Minimumprijs</span>
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="Min €"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="tabular w-full border border-line-strong bg-transparent px-3 py-2.5 text-[13px] outline-none focus-visible:border-navy"
                      />
                    </label>
                    <span aria-hidden="true" className="text-ink-muted">
                      –
                    </span>
                    <label className="flex-1">
                      <span className="sr-only">Maximumprijs</span>
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="Max €"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="tabular w-full border border-line-strong bg-transparent px-3 py-2.5 text-[13px] outline-none focus-visible:border-navy"
                      />
                    </label>
                  </div>
                </fieldset>

                <button
                  type="button"
                  role="switch"
                  aria-checked={inStockOnly}
                  onClick={() => setInStockOnly((v) => !v)}
                  className="flex w-full items-center justify-between border-t border-line pt-6"
                >
                  <span className="text-[12px] uppercase tracking-[0.16em]">
                    Alleen op voorraad
                  </span>
                  <span
                    aria-hidden="true"
                    className={`relative h-6 w-11 shrink-0 border transition-colors duration-300 ${
                      inStockOnly
                        ? "border-forest bg-forest"
                        : "border-line-strong bg-sand"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 transition-all duration-300 ${
                        inStockOnly
                          ? "left-[26px] bg-ink-invert"
                          : "left-0.5 bg-ink-muted"
                      }`}
                    />
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-4 border-t border-line px-6 py-5">
                <button
                  type="button"
                  onClick={clearAll}
                  className="nav-link text-[10.5px] uppercase tracking-[0.22em] text-ink-muted"
                >
                  Wis filters
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="pill pill-navy flex-1"
                >
                  Toon {filtered.length} producten
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
