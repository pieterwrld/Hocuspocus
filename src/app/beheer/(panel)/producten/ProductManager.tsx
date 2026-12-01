"use client";

import { useMemo, useState, useTransition } from "react";
import { saveProductOrder, setProductOverride } from "../../actions";
import type { ProductOverride, SizeChart } from "@/lib/content";

export interface ProductRow {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  image: string | null;
  categories: string;
  adminUrl: string;
}

const euro = (value: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(
    value
  );

/** Saved order first, then everything else in the order the shop returned. */
function initialOrder(rows: ProductRow[], saved: string[]): string[] {
  const known = new Set(rows.map((r) => r.slug));
  const ordered = saved.filter((slug) => known.has(slug));
  const rest = rows.map((r) => r.slug).filter((slug) => !ordered.includes(slug));
  return [...ordered, ...rest];
}

export function ProductManager({
  rows,
  savedOrder,
  overrides,
  charts,
}: {
  rows: ProductRow[];
  savedOrder: string[];
  overrides: Record<string, ProductOverride>;
  charts: SizeChart[];
}) {
  const [order, setOrder] = useState(() => initialOrder(rows, savedOrder));
  const [dirty, setDirty] = useState(false);
  const [local, setLocal] = useState(overrides);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");

  const bySlug = useMemo(
    () => new Map(rows.map((r) => [r.slug, r] as const)),
    [rows]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = order.map((slug) => bySlug.get(slug)).filter(Boolean) as ProductRow[];
    if (!q) return list;
    return list.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.categories.toLowerCase().includes(q)
    );
  }, [order, bySlug, query]);

  const move = (slug: string, direction: -1 | 1) => {
    setOrder((current) => {
      const i = current.indexOf(slug);
      const j = i + direction;
      if (i < 0 || j < 0 || j >= current.length) return current;
      const next = [...current];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setDirty(true);
  };

  const toTop = (slug: string) => {
    setOrder((current) => [slug, ...current.filter((s) => s !== slug)]);
    setDirty(true);
  };

  const persistOrder = () => {
    setNotice(null);
    startTransition(async () => {
      const result = await saveProductOrder(order);
      if (result.error) setNotice(result.error);
      else {
        setDirty(false);
        setNotice("Volgorde opgeslagen.");
      }
    });
  };

  const patchRow = (slug: string, patch: ProductOverride) => {
    setLocal((current) => ({ ...current, [slug]: { ...current[slug], ...patch } }));
    setNotice(null);
    startTransition(async () => {
      const result = await setProductOverride(slug, patch);
      if (result.error) setNotice(result.error);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-ivory px-5 py-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Zoek op naam, merk of categorie"
          className="min-w-0 flex-1 border border-line-strong bg-bone px-3 py-2.5 text-[14px] outline-none focus:border-navy"
        />
        <div className="flex items-center gap-3">
          {notice && <span className="text-[12px] text-ink-soft">{notice}</span>}
          <button
            type="button"
            onClick={persistOrder}
            disabled={!dirty || pending}
            className="btn-block !py-3 !text-[11px] disabled:opacity-40"
          >
            {pending ? "Opslaan..." : dirty ? "Volgorde opslaan" : "Opgeslagen"}
          </button>
        </div>
      </div>

      {query && (
        <p className="text-[12px] text-ink-muted">
          Tijdens het zoeken kun je de volgorde niet betrouwbaar verschuiven.
          Wis het zoekveld om te sorteren.
        </p>
      )}

      <div className="border border-line bg-ivory">
        {visible.length === 0 && (
          <p className="px-5 py-8 text-center text-[14px] text-ink-soft">
            Geen producten gevonden.
          </p>
        )}

        {visible.map((row) => {
          const override = local[row.slug] ?? {};
          const position = order.indexOf(row.slug);
          return (
            <div
              key={row.slug}
              className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-3.5 last:border-b-0"
            >
              <span className="tabular w-7 shrink-0 text-[12px] text-ink-muted">
                {position + 1}
              </span>

              {row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={row.image}
                  alt=""
                  className="h-14 w-12 shrink-0 border border-line object-cover"
                />
              ) : (
                <span className="h-14 w-12 shrink-0 border border-line bg-sand" />
              )}

              <div className="min-w-[160px] flex-1">
                <p className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                  {row.brand}
                </p>
                <p className="text-[13px] leading-snug">{row.name}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {row.categories || "Geen categorie"}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="tabular text-[13px]">
                  {row.onSale && (
                    <span className="mr-1.5 text-ink-muted line-through">
                      {euro(row.regularPrice)}
                    </span>
                  )}
                  <span className={row.onSale ? "text-clay" : ""}>
                    {euro(row.price)}
                  </span>
                </p>
                <p
                  className={`text-[11px] ${row.inStock ? "text-forest" : "text-clay"}`}
                >
                  {row.inStock ? "Op voorraad" : "Uitverkocht"}
                </p>
              </div>

              <label className="flex shrink-0 flex-col gap-1">
                <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Maattabel
                </span>
                <select
                  value={override.sizeChartId ?? ""}
                  onChange={(e) =>
                    patchRow(row.slug, { sizeChartId: e.target.value })
                  }
                  className="h-9 w-[150px] border border-line-strong bg-bone px-2 text-[12px] outline-none focus:border-navy"
                >
                  <option value="">Via categorie</option>
                  {charts.map((chart) => (
                    <option key={chart.id} value={chart.id}>
                      {chart.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(row.slug, -1)}
                  disabled={position === 0}
                  aria-label={`${row.name} omhoog`}
                  className="flex h-9 w-9 items-center justify-center border border-line-strong text-[14px] transition-colors hover:border-navy disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(row.slug, 1)}
                  disabled={position === order.length - 1}
                  aria-label={`${row.name} omlaag`}
                  className="flex h-9 w-9 items-center justify-center border border-line-strong text-[14px] transition-colors hover:border-navy disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => toTop(row.slug)}
                  disabled={position === 0}
                  aria-label={`${row.name} naar voren`}
                  className="flex h-9 items-center border border-line-strong px-2.5 text-[10px] uppercase tracking-[0.14em] transition-colors hover:border-navy disabled:opacity-30"
                >
                  Voorop
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => patchRow(row.slug, { hidden: !override.hidden })}
                  className={`flex h-9 items-center border px-3 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    override.hidden
                      ? "border-clay bg-clay/10 text-clay"
                      : "border-line-strong text-ink-soft hover:border-navy"
                  }`}
                >
                  {override.hidden ? "Verborgen" : "Zichtbaar"}
                </button>
                <a
                  href={row.adminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 items-center border border-line-strong px-3 text-[10px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-navy hover:text-ink"
                >
                  WordPress
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
