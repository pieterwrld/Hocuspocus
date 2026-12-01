"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon, WhatsAppIcon } from "@/components/Icons";
import { siteConfig } from "@/data/site";
import type { SizeChart } from "@/lib/content";

const EASE = [0.16, 1, 0.3, 1] as const;

/** A ruler, drawn here because the shared set has no measuring icon. */
function RulerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="7.5" width="20" height="9" />
      <path d="M6.5 7.5v3M10 7.5v4.5M13.5 7.5v3M17 7.5v4.5" />
    </svg>
  );
}

export function SizeChartModal({ chart }: { chart: SizeChart }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists once the document is mounted
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      // Keep tabbing inside the dialog while it is open.
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button, a[href], [tabindex]:not([tabindex="-1"])'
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

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="-my-2 flex min-h-10 shrink-0 items-center gap-2 py-2 text-[10.5px] uppercase tracking-[0.2em] text-ink-muted transition-colors duration-300 hover:text-forest"
      >
        <RulerIcon className="h-4 w-4" />
        Maattabel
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

                <div className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center p-4">
                  <motion.div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Maattabel ${chart.name}`}
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="pointer-events-auto max-h-[85vh] w-full max-w-[560px] overflow-y-auto border border-line-strong bg-ivory p-6 shadow-2xl md:p-8"
                  >
                    <div className="mb-5 flex items-start justify-between gap-6">
                      <div>
                        <p className="eyebrow mb-2">Maattabel</p>
                        <h2 className="h-display text-[clamp(20px,3.4vw,28px)]">
                          {chart.name}
                        </h2>
                      </div>
                      <button
                        ref={closeRef}
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Maattabel sluiten"
                        className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-forest"
                      >
                        <CloseIcon className="h-5 w-5" />
                      </button>
                    </div>

                    {chart.note && (
                      <p className="mb-5 text-[13.5px] leading-relaxed text-ink-soft">
                        {chart.note}
                      </p>
                    )}

                    <div className="hide-scrollbar overflow-x-auto">
                      <table className="w-full min-w-[420px] border-collapse text-left">
                        <thead>
                          <tr className="border-y border-line-strong">
                            {chart.columns.map((cell) => (
                              <th
                                key={cell}
                                scope="col"
                                className="py-3 pr-6 text-[10px] font-medium uppercase tracking-[0.24em] text-ink-muted"
                              >
                                {cell}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {chart.rows.map((row) => (
                            <tr key={row[0]} className="border-b border-line">
                              <th
                                scope="row"
                                className="py-3.5 pr-6 text-left text-[12px] uppercase tracking-[0.18em]"
                              >
                                {row[0]}
                              </th>
                              {row.slice(1).map((cell, i) => (
                                <td
                                  key={i}
                                  className="tabular py-3.5 pr-6 text-[14px] text-ink-soft"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5">
                      <Link
                        href="/maattabel"
                        onClick={() => setOpen(false)}
                        className="nav-link self-start text-[11px] uppercase tracking-[0.22em]"
                      >
                        Bekijk alle maattabellen
                      </Link>
                      <a
                        href={siteConfig.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 text-[13.5px] text-ink-soft transition-colors hover:text-forest"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0 text-forest" />
                        Twijfel je? Stuur ons een appje.
                      </a>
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
