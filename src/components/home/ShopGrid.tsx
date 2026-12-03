"use client";

import { useMemo, useState } from "react";
import { Section, SectionHeader } from "@/components/Section";
import { ProductCard } from "@/components/ProductCard";
import { FilterIcon } from "@/components/Icons";
import { products as bundled, type Product } from "@/data/products";
import { dealGroups, sortOptions, type SortValue } from "@/data/site";
import {
  FilterDrawer,
  countActiveFilters,
  emptyFilters,
  type DealFilters,
} from "./FilterDrawer";

// Eight is the full grid on every breakpoint, so a page never ends ragged.
const PAGE_SIZE = 8;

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

const priceOf = (p: Product) => p.salePrice ?? p.regularPrice;

export function ShopGrid({
  catalogue,
  bestsellerIds = [],
}: {
  catalogue?: Product[];
  /** Product ids, best selling first, from the last thirty days. */
  bestsellerIds?: number[];
}) {
  const products = catalogue ?? bundled;

  // Sales rank, used to separate products that are equally well
  // stocked. Empty when the report cannot answer, which costs nothing:
  // the ordering below stands on stock alone.
  const rank = useMemo(
    () => new Map(bestsellerIds.map((id, i) => [id, i])),
    [bestsellerIds]
  );
  const [group, setGroup] = useState("alle");
  const [sort, setSort] = useState<SortValue>("featured");
  const [filters, setFilters] = useState<DealFilters>(emptyFilters);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const brandCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
  }, [products]);

  const filtered = useMemo(() => {
    const matches = dealGroups.find((g) => g.slug === group)?.matches ?? [];
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    const result = products.filter((p) => {
      if (!inGroup(p, matches)) return false;
      if (filters.brands.length && !filters.brands.includes(p.brand)) return false;
      if (filters.sizes.length && !p.sizes.some((s) => filters.sizes.includes(s)))
        return false;
      if (filters.inStockOnly && !p.inStock) return false;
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
      default: {
        /**
         * What there is most of to sell, then what sold.
         *
         * This grid is the shop window, so it opens on the products a
         * customer is most likely to be able to buy: the widest run of
         * sizes still in stock. Sales rank only separates products that
         * are equally well stocked.
         *
         * It was the other way round, and that broke twice over. With
         * the report answering, a coat with only XL left led the page
         * over the same coat in five sizes. With the report silent — it
         * is a live call to the shop and it does fail — nothing ranked
         * at all and the grid fell back to catalogue order, which is
         * alphabetical: a football shirt first, a one-size tracksuit
         * straight under it.
         *
         * A product with no size axis — a bag, a watch, a perfume —
         * cannot be half sold out, so it counts as well stocked rather
         * than as a single leftover size.
         */
        const far = Number.MAX_SAFE_INTEGER;
        const breadth = (p: Product) => {
          if (!p.inStock) return -1;
          if (p.sizes.length === 0) return 4;
          return p.sizes.length;
        };

        return [...result].sort((a, b) => {
          const byStock = breadth(b) - breadth(a);
          if (byStock !== 0) return byStock;

          const bySales = (rank.get(a.id) ?? far) - (rank.get(b.id) ?? far);
          if (bySales !== 0) return bySales;

          return b.id - a.id;
        });
      }
    }
  }, [group, sort, filters, rank, products]);

  // Changing any filter sends you back to the first page.
  const pageKey = `${group}|${sort}|${JSON.stringify(filters)}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (lastPageKey !== pageKey) {
    setLastPageKey(pageKey);
    setVisible(PAGE_SIZE);
  }

  const activeCount = countActiveFilters(filters);
  const clearAll = () => {
    setFilters(emptyFilters);
    setGroup("alle");
  };

  return (
    <Section tone="bone" large id="shop">
      <SectionHeader
        title={
          <>
            Shop{" "}
            <span className="shimmer-text">Cyber December Deals</span>
          </>
        }
      />

      {/* Category segments */}
      <div
        className="mb-4 overflow-x-auto hide-scrollbar"
        style={{
          marginInline: "calc(var(--gut) * -1)",
          paddingInline: "var(--gut)",
        }}
      >
        <div className="flex w-max min-w-full gap-0 border border-line-strong">
          {dealGroups.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => setGroup(g.slug)}
              aria-pressed={group === g.slug}
              className={`flex-1 whitespace-nowrap border-r border-line-strong px-5 py-3.5 text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 last:border-r-0 ${
                group === g.slug
                  ? "bg-navy text-ink-invert"
                  : "text-ink hover:bg-sand"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brand chips */}
      <div className="mb-6 overflow-x-auto hide-scrollbar md:overflow-visible">
        <div className="flex w-max gap-2 md:w-auto md:flex-wrap">
          {brandCounts.map(({ brand, count }) => {
            const active = filters.brands.includes(brand);
            return (
              <button
                key={brand}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    brands: active
                      ? f.brands.filter((b) => b !== brand)
                      : [...f.brands, brand],
                  }))
                }
                className={`inline-flex items-start gap-1.5 whitespace-nowrap border px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                  active
                    ? "border-navy bg-navy text-ink-invert"
                    : "border-line-strong text-ink hover:border-navy"
                }`}
              >
                {brand}
                <span
                  className={`tabular text-[10px] leading-none ${
                    active ? "text-ink-invert/60" : "text-ink-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-stretch gap-0 border border-line-strong">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-1 items-center justify-center gap-2.5 border-r border-line-strong bg-navy px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-ink-invert transition-colors duration-300 hover:bg-navy-soft"
        >
          <FilterIcon className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="tabular flex h-5 min-w-5 items-center justify-center bg-camel px-1 text-[10px] text-navy">
              {activeCount}
            </span>
          )}
        </button>

        <label className="flex flex-1 items-center gap-2 px-4">
          <span className="sr-only">Sorteren</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortValue)}
            className="w-full cursor-pointer appearance-none bg-transparent py-4 text-[11px] uppercase tracking-[0.2em] outline-none"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-5 border border-line py-20 text-center">
          <p className="text-[14px] text-ink-soft">
            Geen producten gevonden met deze filters.
          </p>
          <button type="button" onClick={clearAll} className="pill pill-outline">
            Wis filters
          </button>
        </div>
      ) : (
        <>
          <div
            key={`${group}-${sort}-${activeCount}-${filters.brands.join()}`}
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 lg:gap-x-8"
          >
            {filtered.slice(0, visible).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>

          {visible < filtered.length && (
            <div className="mt-14 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="pill pill-outline"
              >
                Toon meer
              </button>
            </div>
          )}
        </>
      )}

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(emptyFilters)}
        brandCounts={brandCounts}
        resultCount={filtered.length}
      />
    </Section>
  );
}
