"use client";

import { useMemo, useState, useTransition } from "react";
import {
  saveCategoryOrder,
  saveProductOrder,
  savePrice,
  saveStock,
  setProductOverride,
} from "../../actions";
import type { ProductOverride, SizeChart } from "@/lib/content";
import type { AdminCategory } from "@/lib/admin-categories";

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
  /** Every category slug this product belongs to, groups included. */
  categorySlugs: string[];
  adminUrl: string;
}

const euro = (value: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(
    value
  );

/** A saved order first, then everything else as the shop returned it. */
function arrange(slugs: string[], saved: string[]): string[] {
  const known = new Set(slugs);
  const ordered = saved.filter((slug) => known.has(slug));
  const placed = new Set(ordered);
  return [...ordered, ...slugs.filter((slug) => !placed.has(slug))];
}

export function ProductManager({
  rows,
  groups,
  savedOrder,
  categoryOrder,
  overrides,
  charts,
  canWrite,
}: {
  rows: ProductRow[];
  groups: { group: string; items: AdminCategory[] }[];
  savedOrder: string[];
  categoryOrder: Record<string, string[]>;
  overrides: Record<string, ProductOverride>;
  charts: SizeChart[];
  canWrite: boolean;
}) {
  /** "" is the whole shop; anything else is one collection. */
  const [active, setActive] = useState("");
  const [query, setQuery] = useState("");
  const [local, setLocal] = useState(overrides);
  const [orders, setOrders] = useState<Record<string, string[]>>({});
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const bySlug = useMemo(
    () => new Map(rows.map((r) => [r.slug, r] as const)),
    [rows]
  );

  /** How many products each category holds, shown next to its name. */
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set("", rows.length);
    for (const row of rows) {
      for (const slug of row.categorySlugs) {
        map.set(slug, (map.get(slug) ?? 0) + 1);
      }
    }
    return map;
  }, [rows]);

  const membersOf = (category: string) =>
    category === ""
      ? rows.map((r) => r.slug)
      : rows.filter((r) => r.categorySlugs.includes(category)).map((r) => r.slug);

  /** The working order for the open category, saved one or not. */
  const order = useMemo(() => {
    if (orders[active]) return orders[active];
    const members = membersOf(active);
    const saved = active === "" ? savedOrder : (categoryOrder[active] ?? []);
    return arrange(members, saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, orders, rows, savedOrder, categoryOrder]);

  const setOrder = (next: string[]) => {
    setOrders((current) => ({ ...current, [active]: next }));
    setDirty((current) => ({ ...current, [active]: true }));
  };

  const visible = useMemo(() => {
    const list = order
      .map((slug) => bySlug.get(slug))
      .filter(Boolean) as ProductRow[];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.categories.toLowerCase().includes(q)
    );
  }, [order, bySlug, query]);

  const move = (slug: string, direction: -1 | 1) => {
    const i = order.indexOf(slug);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };

  const toTop = (slug: string) =>
    setOrder([slug, ...order.filter((s) => s !== slug)]);

  const run = (job: () => Promise<{ error?: string; message?: string }>) => {
    setNotice(null);
    startTransition(async () => {
      const result = await job();
      setNotice(
        result.error
          ? { ok: false, text: result.error }
          : { ok: true, text: result.message ?? "Opgeslagen." }
      );
    });
  };

  const persistOrder = () =>
    run(async () => {
      const result =
        active === ""
          ? await saveProductOrder(order)
          : await saveCategoryOrder(active, order);
      if (!result.error) setDirty((c) => ({ ...c, [active]: false }));
      return result;
    });

  const resetOrder = () =>
    run(async () => {
      const result =
        active === ""
          ? await saveProductOrder([])
          : await saveCategoryOrder(active, []);
      if (!result.error) {
        setOrders((c) => {
          const next = { ...c };
          delete next[active];
          return next;
        });
        setDirty((c) => ({ ...c, [active]: false }));
      }
      return result;
    });

  const patchRow = (slug: string, patch: ProductOverride) => {
    setLocal((current) => ({ ...current, [slug]: { ...current[slug], ...patch } }));
    run(() => setProductOverride(slug, patch));
  };

  const activeLabel =
    groups.flatMap((g) => g.items).find((c) => c.slug === active)?.label ??
    "Alle producten";

  return (
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      {/* ---- Category picker, laid out like the shop's own menu ---- */}
      <aside className="lg:sticky lg:top-[72px] lg:self-start">
        <div className="max-h-[70vh] overflow-y-auto border border-line bg-ivory">
          {groups.map((group) => (
            <div key={group.group} className="border-b border-line last:border-b-0">
              <p className="bg-sand px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                {group.group}
              </p>
              {group.items.map((item) => {
                const selected = item.slug === active;
                const owned = (categoryOrder[item.slug] ?? []).length > 0;
                return (
                  <button
                    key={item.slug || "alles"}
                    type="button"
                    onClick={() => {
                      setActive(item.slug);
                      setQuery("");
                      setNotice(null);
                    }}
                    aria-current={selected ? "true" : undefined}
                    className={`flex w-full items-center gap-2 border-b border-line px-4 py-2.5 text-left text-[13px] transition-colors last:border-b-0 ${
                      item.nested ? "pl-8" : ""
                    } ${
                      selected
                        ? "bg-navy text-ink-invert"
                        : "hover:bg-sand"
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {owned && (
                      <span
                        title="Deze categorie heeft een eigen volgorde"
                        aria-label="Eigen volgorde"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          selected ? "bg-camel-soft" : "bg-forest"
                        }`}
                      />
                    )}
                    <span
                      className={`tabular shrink-0 text-[11px] ${
                        selected ? "text-ink-invert/70" : "text-ink-muted"
                      }`}
                    >
                      {counts.get(item.slug) ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
          Een stip betekent dat die categorie een eigen volgorde heeft. Zonder
          stip volgt hij de volgorde van de winkel.
        </p>
      </aside>

      {/* ---- The products in the chosen category ---- */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-ivory px-5 py-4">
          <div className="min-w-0">
            <p className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
              {activeLabel}
            </p>
            <p className="text-[12px] text-ink-muted">
              {order.length} product{order.length === 1 ? "" : "en"}
              {active === "" ? " in de hele winkel" : " in deze categorie"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resetOrder}
              disabled={pending}
              className="flex h-10 items-center border border-line-strong px-3.5 text-[10px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-navy hover:text-ink disabled:opacity-40"
            >
              Eigen volgorde wissen
            </button>
            <button
              type="button"
              onClick={persistOrder}
              disabled={!dirty[active] || pending}
              className="btn-block !py-3 !text-[11px] disabled:opacity-40"
            >
              {pending
                ? "Opslaan..."
                : dirty[active]
                  ? "Volgorde opslaan"
                  : "Opgeslagen"}
            </button>
          </div>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Zoek binnen deze categorie op naam of merk"
          className="w-full border border-line-strong bg-bone px-3.5 py-2.5 text-[14px] outline-none focus:border-navy"
        />

        {notice && (
          <p
            role="status"
            className={`border-l-2 px-3 py-2 text-[13px] ${
              notice.ok
                ? "border-forest bg-forest/5 text-ink"
                : "border-clay bg-clay/5 text-clay"
            }`}
          >
            {notice.text}
          </p>
        )}

        {query && (
          <p className="text-[12px] text-ink-muted">
            Tijdens het zoeken kun je de volgorde niet betrouwbaar verschuiven.
            Wis het zoekveld om te sorteren.
          </p>
        )}

        <div className="border border-line bg-ivory">
          {visible.length === 0 && (
            <p className="px-5 py-10 text-center text-[14px] text-ink-soft">
              Geen producten in deze categorie.
            </p>
          )}

          {visible.map((row) => (
            <ProductRowCard
              key={row.slug}
              row={row}
              position={order.indexOf(row.slug)}
              total={order.length}
              override={local[row.slug] ?? {}}
              charts={charts}
              canWrite={canWrite}
              pending={pending}
              onMove={move}
              onTop={toTop}
              onPatch={patchRow}
              onRun={run}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductRowCard({
  row,
  position,
  total,
  override,
  charts,
  canWrite,
  pending,
  onMove,
  onTop,
  onPatch,
  onRun,
}: {
  row: ProductRow;
  position: number;
  total: number;
  override: ProductOverride;
  charts: SizeChart[];
  canWrite: boolean;
  pending: boolean;
  onMove: (slug: string, direction: -1 | 1) => void;
  onTop: (slug: string) => void;
  onPatch: (slug: string, patch: ProductOverride) => void;
  onRun: (job: () => Promise<{ error?: string; message?: string }>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [regular, setRegular] = useState(String(row.regularPrice));
  const [sale, setSale] = useState(row.onSale ? String(row.price) : "");

  return (
    <div className="border-b border-line last:border-b-0">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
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
          <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">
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

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMove(row.slug, -1)}
            disabled={position === 0}
            aria-label={`${row.name} omhoog`}
            className="flex h-9 w-9 items-center justify-center border border-line-strong text-[14px] transition-colors hover:border-navy disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(row.slug, 1)}
            disabled={position === total - 1}
            aria-label={`${row.name} omlaag`}
            className="flex h-9 w-9 items-center justify-center border border-line-strong text-[14px] transition-colors hover:border-navy disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onTop(row.slug)}
            disabled={position === 0}
            className="flex h-9 items-center border border-line-strong px-2.5 text-[10px] uppercase tracking-[0.14em] transition-colors hover:border-navy disabled:opacity-30"
          >
            Voorop
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={`flex h-9 items-center border px-3 text-[10px] uppercase tracking-[0.14em] transition-colors ${
              open
                ? "border-navy bg-navy text-ink-invert"
                : "border-line-strong text-ink-soft hover:border-navy"
            }`}
          >
            {open ? "Sluiten" : "Aanpassen"}
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-wrap items-end gap-4 border-t border-line bg-bone px-4 py-4">
          {/* ---- Prices, which really do change WooCommerce ---- */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              Normale prijs
            </span>
            <input
              value={regular}
              onChange={(e) => setRegular(e.target.value)}
              inputMode="decimal"
              disabled={!canWrite}
              className="tabular h-9 w-28 border border-line-strong bg-bone px-2 text-[13px] outline-none focus:border-navy disabled:opacity-50"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              Actieprijs
            </span>
            <input
              value={sale}
              onChange={(e) => setSale(e.target.value)}
              inputMode="decimal"
              placeholder="leeg = geen actie"
              disabled={!canWrite}
              className="tabular h-9 w-36 border border-line-strong bg-bone px-2 text-[13px] outline-none focus:border-navy disabled:opacity-50"
            />
          </label>

          <button
            type="button"
            disabled={!canWrite || pending}
            onClick={() => onRun(() => savePrice(row.id, regular, sale))}
            className="flex h-9 items-center border border-navy bg-navy px-4 text-[10px] uppercase tracking-[0.14em] text-ink-invert transition-colors hover:opacity-90 disabled:opacity-40"
          >
            Prijs opslaan
          </button>

          <button
            type="button"
            disabled={!canWrite || pending}
            onClick={() => onRun(() => saveStock(row.id, !row.inStock))}
            className="flex h-9 items-center border border-line-strong px-4 text-[10px] uppercase tracking-[0.14em] transition-colors hover:border-navy disabled:opacity-40"
          >
            {row.inStock ? "Uitverkocht zetten" : "Op voorraad zetten"}
          </button>

          <span className="h-9 w-px bg-line" aria-hidden />

          {/* ---- Presentation, which only changes this site ---- */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              Maattabel
            </span>
            <select
              value={override.sizeChartId ?? ""}
              onChange={(e) => onPatch(row.slug, { sizeChartId: e.target.value })}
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

          <label className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              Label op de foto
            </span>
            <input
              defaultValue={override.badge ?? ""}
              onBlur={(e) => onPatch(row.slug, { badge: e.target.value })}
              placeholder="bijv. Cyber December"
              className="h-9 w-44 border border-line-strong bg-bone px-2 text-[12px] outline-none focus:border-navy"
            />
          </label>

          <button
            type="button"
            onClick={() => onPatch(row.slug, { hidden: !override.hidden })}
            className={`flex h-9 items-center border px-4 text-[10px] uppercase tracking-[0.14em] transition-colors ${
              override.hidden
                ? "border-clay bg-clay/10 text-clay"
                : "border-line-strong text-ink-soft hover:border-navy"
            }`}
          >
            {override.hidden ? "Verborgen op de site" : "Zichtbaar"}
          </button>

          <a
            href={row.adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center border border-line-strong px-4 text-[10px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-navy hover:text-ink"
          >
            Open in WordPress
          </a>
        </div>
      )}
    </div>
  );
}
