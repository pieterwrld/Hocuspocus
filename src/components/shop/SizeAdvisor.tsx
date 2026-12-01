"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon, WhatsAppIcon } from "@/components/Icons";
import { siteConfig } from "@/data/site";
import type { SizeChart } from "@/lib/content";
import {
  SHOE_BRANDS,
  SLIDERS,
  adviseFromChart,
  adviseShoeSize,
  chartForCategories,
  isFootwear,
  shoeConversion,
  shoeSizesFor,
  type Build,
  type ShoeBrand,
} from "@/data/sizeAdvice";

const EASE = [0.16, 1, 0.3, 1] as const;
const SIZE_KEY = "hoodfash-size";
const BODY_KEY = "hoodfash-body";

/**
 * The track is a single hairline rather than a filled progress bar, and the
 * thumb is an outlined circle. Both need vendor pseudo-elements, which Tailwind
 * cannot express, so they live here.
 */
const SLIDER_CSS = `
.hf-range{-webkit-appearance:none;appearance:none;width:100%;height:44px;cursor:pointer;
  background:linear-gradient(currentColor,currentColor) center/100% 1px no-repeat;}
.hf-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:24px;height:24px;
  border-radius:50%;background:#fff;border:1px solid currentColor;box-sizing:border-box;}
.hf-range::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;
  border:1px solid currentColor;box-sizing:border-box;}
.hf-range:focus-visible{outline:2px solid currentColor;outline-offset:4px;}
@keyframes hf-size-pop{30%{transform:scale(1.06)}}
.hf-size-pop{animation:hf-size-pop .45s ease}
@media (prefers-reduced-motion: reduce){.hf-size-pop{animation:none}}
`;

interface SizeAdvisorProps {
  /** Slugified product categories, used to pick the chart or the shoe mode. */
  categorySlugs: string[];
  /** The table managed in the admin panel, shown when no body chart applies. */
  chart?: SizeChart | null;
  /** Lets the product page preselect the advised size. */
  onPick?: (size: string) => void;
}

export function SizeAdvisor({ categorySlugs, chart, onPick }: SizeAdvisorProps) {
  const bodyChart = useMemo(
    () => chartForCategories(categorySlugs),
    [categorySlugs]
  );
  const footwear = useMemo(() => isFootwear(categorySlugs), [categorySlugs]);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [height, setHeight] = useState<number>(SLIDERS.height.start);
  const [weight, setWeight] = useState<number>(SLIDERS.weight.start);
  const [build, setBuild] = useState<Build>(0);
  const [touched, setTouched] = useState(false);

  const [brand, setBrand] = useState<ShoeBrand>("nike");
  const [brandSize, setBrandSize] = useState<string>("");

  const [saved, setSaved] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists once the document is mounted
  useEffect(() => setMounted(true), []);

  /* A remembered size lives in localStorage, which only exists in the browser,
     so it can only be restored after hydration. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const size = window.localStorage.getItem(SIZE_KEY);
      if (size) setSaved(size);
      const raw = window.localStorage.getItem(BODY_KEY);
      if (raw) {
        const body = JSON.parse(raw) as { h?: number; w?: number; b?: Build };
        if (typeof body.h === "number") setHeight(body.h);
        if (typeof body.w === "number") setWeight(body.w);
        if (body.b === -1 || body.b === 0 || body.b === 1) setBuild(body.b);
        setTouched(true);
      }
    } catch {
      // A blocked or corrupt store simply means we start from the defaults.
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const advice = useMemo(
    () => (bodyChart ? adviseFromChart(height, weight, build, bodyChart) : null),
    [bodyChart, height, weight, build]
  );
  const shoeAdvice = useMemo(
    () => (footwear && brandSize ? adviseShoeSize(brand, brandSize) : null),
    [footwear, brand, brandSize]
  );

  const result = footwear ? shoeAdvice?.size : touched ? advice?.size : undefined;

  const remember = () => {
    if (!result) return;
    try {
      window.localStorage.setItem(SIZE_KEY, result);
      if (!footwear) {
        window.localStorage.setItem(
          BODY_KEY,
          JSON.stringify({ h: height, w: weight, b: build })
        );
      }
    } catch {
      // Not being able to remember is not worth interrupting the customer.
    }
    setSaved(result);
    setJustSaved(true);
    onPick?.(result);
  };

  // Nothing to offer beyond the plain table, and no table either.
  if (!bodyChart && !footwear && !chart) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="-my-2 flex min-h-11 shrink-0 items-center py-2 text-[11px] uppercase tracking-[0.2em] text-ink-muted underline-offset-4 transition-colors duration-300 hover:text-ink hover:underline"
      >
        Welke maat?
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-[80] bg-navy-deep/45 backdrop-blur-[2px]"
                />

                <div className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center p-3">
                  <motion.div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Welke maat past je?"
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: 8 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="pointer-events-auto w-[min(600px,100%)] max-h-[min(88dvh,860px)] overflow-y-auto border border-line-strong bg-ivory shadow-2xl"
                  >
                    <style>{SLIDER_CSS}</style>

                    <div className="flex items-start justify-between gap-6 border-b border-line px-6 py-5 md:px-8">
                      <h2 className="text-[12px] uppercase tracking-[0.26em]">
                        Welke maat past je?
                      </h2>
                      <button
                        ref={closeRef}
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Sluiten"
                        className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-forest"
                      >
                        <CloseIcon className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="grid gap-8 px-6 py-7 md:px-8">
                      {footwear ? (
                        <ShoeFields
                          brand={brand}
                          brandSize={brandSize}
                          onBrand={(b) => {
                            setBrand(b);
                            setBrandSize("");
                          }}
                          onSize={setBrandSize}
                        />
                      ) : bodyChart ? (
                        <BodyFields
                          height={height}
                          weight={weight}
                          build={build}
                          onHeight={(v) => {
                            setHeight(v);
                            setTouched(true);
                          }}
                          onWeight={(v) => {
                            setWeight(v);
                            setTouched(true);
                          }}
                          onBuild={(v) => {
                            setBuild(v);
                            setTouched(true);
                          }}
                        />
                      ) : null}

                      {(bodyChart || footwear) && (
                        <div className="grid grid-cols-[auto_1fr] items-start gap-x-7 gap-y-1.5 border-t border-line pt-7">
                          <span
                            key={result ?? "none"}
                            className="hf-size-pop h-display row-span-2 text-[clamp(60px,7vw,92px)] leading-[0.9]"
                          >
                            {result ?? "?"}
                          </span>
                          <p className="text-[11px] uppercase tracking-[0.26em] text-ink-muted">
                            Ons advies voor dit model
                          </p>
                          <p
                            aria-live="polite"
                            className="text-[15px] leading-relaxed text-ink-soft"
                          >
                            {result
                              ? footwear
                                ? shoeAdvice?.note
                                : adviceSentence(advice, bodyChart?.name ?? "")
                              : footwear
                                ? "Kies je merk en je maat."
                                : "Stel eerst je lengte en gewicht in."}
                          </p>
                          {result && !footwear && advice?.reason && (
                            <p className="col-start-2 text-[13px] text-ink-muted">
                              {advice.reason}
                            </p>
                          )}
                          {result && !footwear && advice?.between && (
                            <p className="col-start-2 text-[13px] text-ink-muted">
                              {`Je zit tussen ${advice.between[0]} en ${advice.between[1]}. Wil je het ruimer, neem ${advice.between[1]}; strakker, neem ${advice.between[0]}.`}
                            </p>
                          )}
                          <span className="sr-only" aria-live="polite">
                            {result ? `Ons advies: maat ${result}` : ""}
                          </span>
                        </div>
                      )}

                      {(bodyChart || footwear) && (
                        <div className="flex flex-col gap-4">
                          <button
                            type="button"
                            onClick={remember}
                            disabled={!result}
                            className="btn-block w-full"
                          >
                            Onthoud mijn maat
                          </button>
                          {justSaved && (
                            <p className="text-[11px] uppercase tracking-[0.22em] text-forest">
                              Opgeslagen, zichtbaar bij elk product
                            </p>
                          )}
                          {!justSaved && saved && (
                            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                              {`Onthouden: ${saved}`}
                            </p>
                          )}
                          <a
                            href={siteConfig.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2.5 text-[13.5px] text-ink-soft transition-colors hover:text-forest"
                          >
                            <WhatsAppIcon className="h-4 w-4 shrink-0 text-forest" />
                            Liever overleggen? WhatsApp
                          </a>
                        </div>
                      )}

                      <div className="border-t border-line pt-7">
                        <h3 className="mb-4 text-[11px] uppercase tracking-[0.26em]">
                          Maattabel
                        </h3>
                        {footwear ? (
                          <ShoeTable />
                        ) : bodyChart ? (
                          <BodyTable rows={bodyChart.rows} />
                        ) : chart ? (
                          <PlainTable chart={chart} />
                        ) : null}

                        <Link
                          href="/maattabel"
                          onClick={() => setOpen(false)}
                          className="nav-link mt-5 inline-block text-[11px] uppercase tracking-[0.22em]"
                        >
                          Bekijk alle maattabellen
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function adviceSentence(
  advice: ReturnType<typeof adviseFromChart> | null,
  chartName: string
): string {
  if (!advice) return "";
  if (advice.outside) {
    return `${advice.size} is onze beste schatting, maar je lengte en gewicht vallen buiten de maattabel. Stuur ons een appje, dan adviseren we je persoonlijk.`;
  }
  const [h0, h1] = advice.row.h;
  const [w0, w1] = advice.row.w;
  return `${advice.size} past volgens de maattabel ${chartName} bij ${h0} tot ${h1} cm en ${w0} tot ${w1} kg.`;
}

function Field({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] uppercase tracking-[0.26em] text-ink-muted">
          {label}
        </span>
        <span className="tabular text-[15px]">{value}</span>
      </div>
      {children}
    </div>
  );
}

function BodyFields({
  height,
  weight,
  build,
  onHeight,
  onWeight,
  onBuild,
}: {
  height: number;
  weight: number;
  build: Build;
  onHeight: (v: number) => void;
  onWeight: (v: number) => void;
  onBuild: (v: Build) => void;
}) {
  const builds: { value: Build; label: string }[] = [
    { value: -1, label: "Slank" },
    { value: 0, label: "Gemiddeld" },
    { value: 1, label: "Atletisch / breed" },
  ];

  return (
    <div className="grid gap-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Lengte" value={`${height} cm`}>
          <input
            type="range"
            className="hf-range text-ink"
            min={SLIDERS.height.min}
            max={SLIDERS.height.max}
            step={SLIDERS.height.step}
            value={height}
            aria-label="Lengte"
            aria-valuetext={`${height} centimeter`}
            onChange={(e) => onHeight(Number(e.target.value))}
          />
        </Field>

        <Field label="Gewicht" value={`${weight} kg`}>
          <input
            type="range"
            className="hf-range text-ink"
            min={SLIDERS.weight.min}
            max={SLIDERS.weight.max}
            step={SLIDERS.weight.step}
            value={weight}
            aria-label="Gewicht"
            aria-valuetext={`${weight} kilo`}
            onChange={(e) => onWeight(Number(e.target.value))}
          />
        </Field>
      </div>

      <div>
        <span className="mb-3 block text-[11px] uppercase tracking-[0.26em] text-ink-muted">
          Postuur
        </span>
        <div className="flex overflow-hidden rounded-full border border-line-strong">
          {builds.map((option, i) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={build === option.value}
              onClick={() => onBuild(option.value)}
              className={`min-h-11 flex-1 px-3 text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                i > 0 ? "border-l border-line-strong" : ""
              } ${
                build === option.value
                  ? "bg-navy text-ink-invert"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShoeFields({
  brand,
  brandSize,
  onBrand,
  onSize,
}: {
  brand: ShoeBrand;
  brandSize: string;
  onBrand: (b: ShoeBrand) => void;
  onSize: (s: string) => void;
}) {
  return (
    <div className="grid gap-7">
      <p className="text-[14px] leading-relaxed text-ink-soft">
        Onze schoenen vallen kleiner dan je gewend bent. Kies het merk waarvan je
        je maat kent, dan rekenen we het voor je om.
      </p>

      <div>
        <span className="mb-3 block text-[11px] uppercase tracking-[0.26em] text-ink-muted">
          Merk
        </span>
        <div className="flex overflow-hidden rounded-full border border-line-strong">
          {SHOE_BRANDS.map((option, i) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={brand === option.id}
              onClick={() => onBrand(option.id)}
              className={`min-h-11 flex-1 px-3 text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                i > 0 ? "border-l border-line-strong" : ""
              } ${
                brand === option.id
                  ? "bg-navy text-ink-invert"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-3">
        <span className="text-[11px] uppercase tracking-[0.26em] text-ink-muted">
          Jouw maat
        </span>
        <select
          value={brandSize}
          onChange={(e) => onSize(e.target.value)}
          className="tabular min-h-11 w-full border border-line-strong bg-bone px-3 text-[14px] outline-none focus:border-navy"
        >
          <option value="">Kies een maat</option>
          {shoeSizesFor(brand).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function TableShell({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="hide-scrollbar overflow-x-auto">
      <table className="tabular w-full min-w-[320px] border-collapse text-left text-[13px]">
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="pb-3 pr-5 text-[10px] font-medium uppercase tracking-[0.26em] text-ink-muted"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function BodyTable({
  rows,
}: {
  rows: { size: string; h: [number, number]; w: [number, number] }[];
}) {
  return (
    <TableShell headers={["Maat", "Lengte", "Gewicht"]}>
      {rows.map((row) => (
        <tr key={row.size} className="border-t border-line">
          <th
            scope="row"
            className="py-3 pr-5 text-left text-[12px] uppercase tracking-[0.18em]"
          >
            {row.size}
          </th>
          <td className="py-3 pr-5 text-ink-soft">{`${row.h[0]} tot ${row.h[1]} cm`}</td>
          <td className="py-3 pr-5 text-ink-soft">{`${row.w[0]} tot ${row.w[1]} kg`}</td>
        </tr>
      ))}
    </TableShell>
  );
}

function ShoeTable() {
  return (
    <TableShell headers={["Nike / New Balance", "Adidas", "Onze maat"]}>
      {shoeConversion.map((row) => (
        <tr key={row.ours} className="border-t border-line">
          <th
            scope="row"
            className="py-3 pr-5 text-left text-[12px] uppercase tracking-[0.18em]"
          >
            {row.nike}
          </th>
          <td className="py-3 pr-5 text-ink-soft">{row.adidas}</td>
          <td className="py-3 pr-5">{row.ours}</td>
        </tr>
      ))}
    </TableShell>
  );
}

function PlainTable({ chart }: { chart: SizeChart }) {
  return (
    <TableShell headers={chart.columns}>
      {chart.rows.map((row) => (
        <tr key={row[0]} className="border-t border-line">
          <th
            scope="row"
            className="py-3 pr-5 text-left text-[12px] uppercase tracking-[0.18em]"
          >
            {row[0]}
          </th>
          {row.slice(1).map((cell, i) => (
            <td key={i} className="py-3 pr-5 text-ink-soft">
              {cell}
            </td>
          ))}
        </tr>
      ))}
    </TableShell>
  );
}
