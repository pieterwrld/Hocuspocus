"use client";

import { useRef, useState, useTransition } from "react";
import { setImage } from "../../actions";
import type { ImageSlot } from "../../slots";

export function ImageSlotRow({
  slot,
  current,
}: {
  slot: ImageSlot;
  current?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const shown = current || slot.fallback;
  const replaced = Boolean(current);

  const upload = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("slot", slot.id);
      const res = await fetch("/api/beheer/upload", { method: "POST", body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Uploaden mislukt.");
        return;
      }
      startTransition(async () => {
        const result = await setImage(slot.id, data.url!);
        if (result.error) setError(result.error);
      });
    } catch {
      setError("Uploaden mislukt.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const reset = () => {
    setError(null);
    startTransition(async () => {
      const result = await setImage(slot.id, null);
      if (result.error) setError(result.error);
    });
  };

  const busy = pending || uploading;

  return (
    <div className="flex flex-wrap items-start gap-4 border-b border-line px-5 py-5 last:border-b-0">
      {/* Remote shop images and blob uploads alike, so a plain img is right here */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={shown}
        alt=""
        className="h-20 w-20 shrink-0 border border-line object-cover"
      />

      <div className="min-w-[180px] flex-1">
        <p className="text-[12px] uppercase tracking-[0.16em]">{slot.label}</p>
        {slot.hint && (
          <p className="mt-1 text-[12px] text-ink-muted">{slot.hint}</p>
        )}
        <p className="mt-1.5 text-[11px] text-camel">
          {replaced ? "Eigen foto" : "Standaardfoto"}
        </p>
        {error && <p className="mt-1.5 text-[12px] text-clay">{error}</p>}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <label
          className={`flex h-9 cursor-pointer items-center border border-line-strong px-3.5 text-[11px] uppercase tracking-[0.16em] transition-colors hover:border-navy ${
            busy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          {uploading ? "Uploaden..." : "Vervang"}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </label>

        {replaced && (
          <button
            type="button"
            onClick={reset}
            disabled={busy}
            className="flex h-9 items-center border border-line-strong px-3.5 text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:border-clay hover:text-clay disabled:opacity-50"
          >
            Standaard
          </button>
        )}
      </div>
    </div>
  );
}
