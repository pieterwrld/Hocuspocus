"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/Icons";

interface StockAlertProps {
  slug: string;
  /** The sold-out size this panel is for; null for a whole sold-out item. */
  size: string | null;
  onClose?: () => void;
}

const field =
  "h-12 w-full border border-line-strong bg-bone px-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-navy";

/**
 * "Mail me als er weer voorraad is", the panel the live shop opens when you
 * tap a size that is gone. Name and e-mail are required, the phone number is
 * optional, and the request is stored on the shop's own side.
 */
export function StockAlert({ slug, size, onClose }: StockAlertProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus({ preventScroll: true });
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError(null);

    try {
      const res = await fetch("/api/voorraad-melding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, slug, size }),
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

  return (
    <div className="mt-5 border border-line-strong bg-ivory p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-condensed flex items-center gap-2 text-[15px] font-bold uppercase tracking-[0.1em] text-ink">
            <span aria-hidden="true">🔔</span>
            Mail me als er weer voorraad is
          </p>
          {size && (
            <p className="mt-1.5 text-[13px] text-ink-soft">
              Maat: <strong className="font-semibold text-ink">{size}</strong>
            </p>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="-mr-1.5 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center text-ink-muted transition-colors duration-300 hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {state === "done" ? (
        <p className="mt-4 flex items-start gap-3 border border-camel bg-camel-pale px-4 py-3.5 text-[13.5px] leading-relaxed text-ink">
          <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
          Gelukt. Je krijgt een mail zodra
          {size ? ` maat ${size} ` : " dit item "}
          weer op voorraad is.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-2.5">
          <label>
            <span className="sr-only">Jouw naam</span>
            <input
              ref={firstFieldRef}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jouw naam *"
              autoComplete="name"
              className={field}
            />
          </label>

          <label>
            <span className="sr-only">E-mailadres</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mailadres *"
              autoComplete="email"
              className={field}
            />
          </label>

          <label>
            <span className="sr-only">Telefoonnummer</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Telefoonnummer (optioneel)"
              autoComplete="tel"
              className={field}
            />
          </label>

          <button
            type="submit"
            disabled={state === "sending"}
            className="btn-block mt-1.5 h-13 min-h-13 !py-0 !text-[12px]"
          >
            <span className="relative z-[2]">
              {state === "sending" ? "Bezig…" : "Voorraadupdate ontvangen"}
            </span>
          </button>

          {error && (
            <p role="alert" className="text-[12.5px] text-clay">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
