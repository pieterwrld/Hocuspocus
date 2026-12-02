"use client";

import { useState } from "react";
import type { OrderView } from "@/lib/wooAdmin";
import { OrderSummary } from "./OrderSummary";

const FIELD =
  "w-full border border-line-strong bg-bone px-3.5 py-3 text-[15px] outline-none transition-colors duration-200 focus:border-ink";

/**
 * Find your order with the number from the confirmation mail and the
 * e-mail you ordered with. No account, no password: this shop checks out
 * as a guest, so there is nothing to log in to.
 */
export function OrderLookup() {
  const [order, setOrder] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<OrderView | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFound(null);

    const res = await fetch("/api/bestelling", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order, email }),
    }).catch(() => null);

    const data = await res?.json().catch(() => null);
    setBusy(false);

    if (!res?.ok || !data?.order) {
      setError(
        data?.error ??
          "Dat lukte niet. Probeer het zo nog eens, of app ons even."
      );
      return;
    }
    setFound(data.order as OrderView);
  }

  if (found) {
    return (
      <div className="w-full">
        <OrderSummary order={found} />
        <button
          type="button"
          onClick={() => {
            setFound(null);
            setOrder("");
            setEmail("");
          }}
          className="nav-link mt-8 text-[11px] uppercase tracking-[0.26em]"
        >
          Een andere bestelling opzoeken
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-[420px]">
      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="order-number"
            className="caps mb-2 block text-[11px]"
          >
            Bestelnummer
          </label>
          <input
            id="order-number"
            required
            inputMode="numeric"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="Bijvoorbeeld 80355"
            className={FIELD}
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="order-email" className="caps mb-2 block text-[11px]">
            E-mailadres van je bestelling
          </label>
          <input
            id="order-email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jouw@email.nl"
            className={FIELD}
            autoComplete="email"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 border-l-2 border-ink pl-3 text-[14px] leading-relaxed text-ink-soft"
        >
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-block mt-6">
        {busy ? "Even zoeken…" : "Bestelling opzoeken"}
      </button>

      <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
        Je bestelnummer staat bovenaan de bevestigingsmail, met een hekje
        ervoor.
      </p>
    </form>
  );
}
