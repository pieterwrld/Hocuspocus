"use client";

import { useState, useTransition } from "react";
import { refreshFromShop } from "../actions";

/**
 * Reads the shop again, now.
 *
 * Here because the webhook is not a guarantee: it can be off, pointed
 * at an old address, or simply not fire for the change you made. A
 * swapped photo is the common one — the product did not change, its
 * picture did.
 */
export function RefreshButton() {
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setNotice(null);
            const result = await refreshFromShop();
            setNotice(result.error ?? result.message ?? null);
          })
        }
        className="flex h-10 items-center border border-navy bg-navy px-4 text-[10px] uppercase tracking-[0.16em] text-ink-invert transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {pending ? "Bezig…" : "Winkel opnieuw uitlezen"}
      </button>
      {notice && <span className="text-[12.5px] text-ink-soft">{notice}</span>}
    </div>
  );
}
