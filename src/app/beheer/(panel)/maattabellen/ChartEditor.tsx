"use client";

import { useState, useTransition } from "react";
import { saveCategoryCharts, saveSizeCharts } from "../../actions";
import type { SizeChart } from "@/lib/content";

export interface CategoryRow {
  slug: string;
  name: string;
  count: number;
}

const cell =
  "w-full border border-line-strong bg-bone px-2 py-1.5 text-[13px] outline-none focus:border-navy";

function makeId(name: string, taken: string[]): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "tabel";
  if (!taken.includes(base)) return base;
  let n = 2;
  while (taken.includes(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function ChartEditor({
  initialCharts,
  initialMapping,
  categories,
}: {
  initialCharts: SizeChart[];
  initialMapping: Record<string, string>;
  categories: CategoryRow[];
}) {
  const [charts, setCharts] = useState<SizeChart[]>(initialCharts);
  const [mapping, setMapping] = useState(initialMapping);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const update = (id: string, patch: Partial<SizeChart>) =>
    setCharts((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const addChart = () => {
    const id = makeId("Nieuwe tabel", charts.map((c) => c.id));
    setCharts((cs) => [
      ...cs,
      {
        id,
        name: "Nieuwe tabel",
        columns: ["Maat", "Borst (cm)"],
        rows: [["S", ""]],
      },
    ]);
  };

  const removeChart = (id: string) => {
    setCharts((cs) => cs.filter((c) => c.id !== id));
    setMapping((m) => {
      const next = { ...m };
      for (const [slug, chartId] of Object.entries(next)) {
        if (chartId === id) delete next[slug];
      }
      return next;
    });
  };

  const setCell = (id: string, r: number, c: number, value: string) =>
    setCharts((cs) =>
      cs.map((chart) => {
        if (chart.id !== id) return chart;
        const rows = chart.rows.map((row, ri) =>
          ri === r ? row.map((v, ci) => (ci === c ? value : v)) : row
        );
        return { ...chart, rows };
      })
    );

  const setColumn = (id: string, index: number, value: string) =>
    setCharts((cs) =>
      cs.map((chart) =>
        chart.id === id
          ? {
              ...chart,
              columns: chart.columns.map((col, i) => (i === index ? value : col)),
            }
          : chart
      )
    );

  const addColumn = (id: string) =>
    setCharts((cs) =>
      cs.map((chart) =>
        chart.id === id
          ? {
              ...chart,
              columns: [...chart.columns, "Nieuw"],
              rows: chart.rows.map((r) => [...r, ""]),
            }
          : chart
      )
    );

  const removeColumn = (id: string, index: number) =>
    setCharts((cs) =>
      cs.map((chart) =>
        chart.id === id
          ? {
              ...chart,
              columns: chart.columns.filter((_, i) => i !== index),
              rows: chart.rows.map((r) => r.filter((_, i) => i !== index)),
            }
          : chart
      )
    );

  const addRow = (id: string) =>
    setCharts((cs) =>
      cs.map((chart) =>
        chart.id === id
          ? { ...chart, rows: [...chart.rows, chart.columns.map(() => "")] }
          : chart
      )
    );

  const removeRow = (id: string, index: number) =>
    setCharts((cs) =>
      cs.map((chart) =>
        chart.id === id
          ? { ...chart, rows: chart.rows.filter((_, i) => i !== index) }
          : chart
      )
    );

  const persistCharts = () => {
    setNotice(null);
    startTransition(async () => {
      const result = await saveSizeCharts(charts);
      setNotice(result.error ?? "Maattabellen opgeslagen.");
    });
  };

  const persistMapping = () => {
    setNotice(null);
    startTransition(async () => {
      const result = await saveCategoryCharts(mapping);
      setNotice(result.error ?? "Koppeling opgeslagen.");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <p className="border border-line-strong bg-sand/50 px-4 py-3 text-[13px] text-ink-soft">
          {notice}
        </p>
      )}

      <div className="flex flex-col gap-5">
        {charts.map((chart) => (
          <section key={chart.id} className="border border-line bg-ivory">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
              <input
                value={chart.name}
                onChange={(e) => update(chart.id, { name: e.target.value })}
                aria-label="Naam van de tabel"
                className="min-w-[180px] flex-1 border border-line-strong bg-bone px-3 py-2 text-[14px] outline-none focus:border-navy"
              />
              <span className="tabular text-[11px] text-ink-muted">
                id: {chart.id}
              </span>
              <button
                type="button"
                onClick={() => removeChart(chart.id)}
                className="flex h-9 items-center border border-line-strong px-3 text-[10px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-clay hover:text-clay"
              >
                Verwijder
              </button>
            </div>

            <div className="overflow-x-auto px-5 py-5">
              <table className="w-full min-w-[520px] border-collapse">
                <thead>
                  <tr>
                    {chart.columns.map((col, ci) => (
                      <th key={ci} className="p-1 align-bottom">
                        <div className="flex flex-col gap-1">
                          <input
                            value={col}
                            onChange={(e) =>
                              setColumn(chart.id, ci, e.target.value)
                            }
                            aria-label={`Kolom ${ci + 1}`}
                            className={`${cell} font-medium`}
                          />
                          <button
                            type="button"
                            onClick={() => removeColumn(chart.id, ci)}
                            disabled={chart.columns.length <= 2}
                            className="text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-clay disabled:opacity-30"
                          >
                            Kolom weg
                          </button>
                        </div>
                      </th>
                    ))}
                    <th className="w-10 p-1" />
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row, ri) => (
                    <tr key={ri}>
                      {chart.columns.map((_, ci) => (
                        <td key={ci} className="p-1">
                          <input
                            value={row[ci] ?? ""}
                            onChange={(e) =>
                              setCell(chart.id, ri, ci, e.target.value)
                            }
                            aria-label={`Rij ${ri + 1}, kolom ${ci + 1}`}
                            className={cell}
                          />
                        </td>
                      ))}
                      <td className="p-1 text-center">
                        <button
                          type="button"
                          onClick={() => removeRow(chart.id, ri)}
                          aria-label={`Rij ${ri + 1} verwijderen`}
                          className="text-[14px] text-ink-muted hover:text-clay"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addRow(chart.id)}
                  className="flex h-9 items-center border border-line-strong px-3.5 text-[10px] uppercase tracking-[0.14em] transition-colors hover:border-navy"
                >
                  Rij erbij
                </button>
                <button
                  type="button"
                  onClick={() => addColumn(chart.id)}
                  className="flex h-9 items-center border border-line-strong px-3.5 text-[10px] uppercase tracking-[0.14em] transition-colors hover:border-navy"
                >
                  Kolom erbij
                </button>
              </div>

              <label className="mt-5 flex flex-col gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  Toelichting onder de tabel
                </span>
                <input
                  value={chart.note ?? ""}
                  onChange={(e) => update(chart.id, { note: e.target.value })}
                  placeholder="Bijvoorbeeld hoe je moet opmeten."
                  className={cell}
                />
              </label>
            </div>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={addChart}
          className="pill pill-outline !px-6 !py-3 !text-[10px]"
        >
          Nieuwe tabel
        </button>
        <button
          type="button"
          onClick={persistCharts}
          disabled={pending}
          className="btn-block !py-3.5 !text-[11px]"
        >
          {pending ? "Opslaan..." : "Tabellen opslaan"}
        </button>
      </div>

      <section className="border border-line bg-ivory">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-[12px] uppercase tracking-[0.2em]">
            Tabel per categorie
          </h2>
          <p className="mt-1.5 text-[13px] text-ink-soft">
            Een product erft de tabel van zijn categorie, tenzij je bij het
            product zelf een andere kiest.
          </p>
        </div>

        <div className="grid gap-px bg-[color:var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex items-center justify-between gap-3 bg-ivory px-4 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px]">{cat.name}</span>
                <span className="tabular text-[11px] text-ink-muted">
                  {cat.count} producten
                </span>
              </span>
              <select
                value={mapping[cat.slug] ?? ""}
                onChange={(e) =>
                  setMapping((m) => ({ ...m, [cat.slug]: e.target.value }))
                }
                className="h-9 w-[140px] shrink-0 border border-line-strong bg-bone px-2 text-[12px] outline-none focus:border-navy"
              >
                <option value="">Geen</option>
                {charts.map((chart) => (
                  <option key={chart.id} value={chart.id}>
                    {chart.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <div className="flex justify-end border-t border-line px-5 py-4">
          <button
            type="button"
            onClick={persistMapping}
            disabled={pending}
            className="btn-block !py-3.5 !text-[11px]"
          >
            {pending ? "Opslaan..." : "Koppeling opslaan"}
          </button>
        </div>
      </section>
    </div>
  );
}
