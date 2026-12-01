"use client";

import { useActionState } from "react";
import { notifyProduct, type NotifyResult } from "./actions";

export function NotifyButton({
  productId,
  waiting,
}: {
  productId: number;
  waiting: number;
}) {
  const [state, action, pending] = useActionState<NotifyResult | null, FormData>(
    notifyProduct,
    null
  );

  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        disabled={pending || waiting === 0}
        className="flex h-10 items-center border border-navy bg-navy px-4 text-[11px] uppercase tracking-[0.16em] text-ink-invert transition-opacity duration-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pending
          ? "Versturen…"
          : `Stuur voorraadupdate (${waiting})`}
      </button>

      {state && (
        <span
          className={`text-[12.5px] ${state.ok ? "text-forest" : "text-clay"}`}
        >
          {state.message}
        </span>
      )}
    </form>
  );
}
