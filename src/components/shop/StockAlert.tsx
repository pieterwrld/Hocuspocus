"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/Icons";

interface StockAlertProps {
  slug: string;
  /** The size the shopper picked, when the page knows one. */
  size: string | null;
}

/**
 * Sold out: instead of a dead button, take an address and tell the shopper
 * once it is back. The request is stored on the shop's own side, so the list
 * survives and can be mailed from the admin panel.
 */
export function StockAlert({ slug, size }: StockAlertProps) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError(null);

    try {
      const res = await fetch("/api/voorraad-melding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, slug, size }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Aanmelden lukte niet. Probeer het zo nog eens.");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("Geen verbinding. Probeer het zo nog eens.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div className="mt-8 flex items-start gap-3 border border-camel bg-camel-pale px-4 py-4">
        <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
        <p className="text-[13px] leading-relaxed text-ink">
          Gelukt. Je krijgt een mail zodra
          {size ? ` maat ${size} ` : " dit item "}
          weer op voorraad is.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 border border-line-strong p-4">
      <p className="font-condensed text-[12px] font-bold uppercase tracking-[0.18em] text-ink">
        Uitverkocht — hou mij op de hoogte
      </p>
      <p className="mt-1.5 text-[12.5px] leading-snug text-ink-soft">
        Laat je e-mailadres achter, dan krijg je bericht zodra
        {size ? ` maat ${size}` : " dit item"} terug is.
      </p>

      <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">E-mailadres</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jouw@email.nl"
            autoComplete="email"
            className="h-12 w-full border border-line-strong px-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-navy"
          />
        </label>
        <button
          type="submit"
          disabled={state === "sending"}
          className="btn-block h-12 !py-0 shrink-0 !px-6 !text-[11px]"
        >
          <span className="relative z-[2]">
            {state === "sending" ? "Bezig…" : "Hou mij op de hoogte"}
          </span>
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2.5 text-[12.5px] text-clay">
          {error}
        </p>
      )}
    </form>
  );
}
