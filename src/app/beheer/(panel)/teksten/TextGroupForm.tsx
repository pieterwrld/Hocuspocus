"use client";

import { useActionState } from "react";
import { saveTexts, type ActionState } from "../../actions";
import { inputClass } from "../../ui";
import type { TextGroup } from "../../slots";

const initial: ActionState = {};

export function TextGroupForm({
  group,
  values,
}: {
  group: TextGroup;
  values: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(saveTexts, initial);

  return (
    <form action={formAction} className="border border-line bg-ivory">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-[12px] uppercase tracking-[0.2em]">{group.title}</h2>
        {group.description && (
          <p className="mt-1.5 text-[13px] text-ink-soft">{group.description}</p>
        )}
      </div>

      <div className="flex flex-col gap-5 px-5 py-5">
        {group.slots.map((slot) => (
          <label key={slot.id} className="flex flex-col gap-2">
            <span className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[12px] uppercase tracking-[0.16em]">
                {slot.label}
              </span>
              {values[slot.id] && (
                <span className="text-[11px] text-camel">aangepast</span>
              )}
            </span>
            {slot.multiline ? (
              <textarea
                name={`slot:${slot.id}`}
                defaultValue={values[slot.id] ?? ""}
                placeholder={slot.fallback}
                rows={3}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            ) : (
              <input
                type="text"
                name={`slot:${slot.id}`}
                defaultValue={values[slot.id] ?? ""}
                placeholder={slot.fallback}
                className={inputClass}
              />
            )}
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
        <p className="text-[12px] text-ink-muted">
          Laat een veld leeg om de standaardtekst te gebruiken.
        </p>
        <div className="flex items-center gap-3">
          {state.error && (
            <span className="text-[12px] text-clay">{state.error}</span>
          )}
          {state.ok && (
            <span className="text-[12px] text-forest">{state.message}</span>
          )}
          <button type="submit" disabled={pending} className="btn-block">
            {pending ? "Opslaan..." : "Opslaan"}
          </button>
        </div>
      </div>
    </form>
  );
}
