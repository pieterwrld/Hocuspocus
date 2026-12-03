"use client";

import { useActionState } from "react";
import { sendTestMail, type NotifyResult } from "./actions";
import { inputClass } from "../../ui";

/** Proves the provider and its DNS before a customer depends on it. */
export function TestMail({ provider }: { provider: string | null }) {
  const [state, action, pending] = useActionState<NotifyResult | null, FormData>(
    sendTestMail,
    null
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <p className="text-[13.5px] text-ink-soft">
        {provider
          ? `Verstuurt via ${provider}. Stuur een testmail om te zien of hij aankomt en niet in spam belandt.`
          : "Nog geen mailprovider ingesteld."}
      </p>

      <div className="flex flex-wrap gap-2">
        <input
          type="email"
          name="to"
          required
          placeholder="jouw@email.nl"
          className={`${inputClass} max-w-[280px] flex-1`}
        />
        <button
          type="submit"
          disabled={pending || !provider}
          className="flex h-10 shrink-0 items-center border border-navy bg-navy px-4 text-[11px] uppercase tracking-[0.16em] text-ink-invert transition-opacity duration-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Versturen…" : "Stuur testmail"}
        </button>
      </div>

      {state && (
        <p
          className={`text-[12.5px] ${state.ok ? "text-forest" : "text-clay"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
