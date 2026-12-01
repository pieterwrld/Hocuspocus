"use client";

import { useActionState } from "react";
import { login, type ActionState } from "../actions";
import { inputClass } from "../ui";

const initial: ActionState = {};

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="eyebrow">Wachtwoord</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={!configured}
          className={inputClass}
        />
      </label>

      {state.error && (
        <p className="border border-clay/40 bg-clay/5 px-4 py-3 text-[13px] text-clay">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !configured}
        className="btn-block w-full"
      >
        {pending ? "Bezig..." : "Inloggen"}
      </button>
    </form>
  );
}
