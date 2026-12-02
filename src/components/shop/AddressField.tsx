"use client";

import { useEffect, useRef, useState } from "react";

export interface PickedAddress {
  street: string;
  houseNumber: string;
  postcode: string;
  city: string;
}

interface Hit {
  id: string;
  label: string;
}

/**
 * Street and house number with live suggestions from the Dutch address
 * register, the way the old checkout had it. Picking one fills the
 * postcode and town, so nobody mistypes their own address.
 *
 * Suggestions are a convenience, never a gate: the field stays a plain
 * text input, so a foreign address or an outage is no obstacle.
 */
export function AddressField({
  value,
  onChange,
  onPick,
  enabled,
  className,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  onPick: (address: PickedAddress) => void;
  /** Only the Dutch register is queried, so this is off for other countries. */
  enabled: boolean;
  className: string;
  id: string;
}) {
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  // Set when the field is filled from a suggestion, so choosing one does
  // not immediately trigger a fresh lookup for the text it just wrote.
  const justPicked = useRef(false);

  useEffect(() => {
    if (!enabled || justPicked.current) {
      justPicked.current = false;
      return;
    }
    const query = value.trim();
    if (query.length < 3) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing a stale list, no fetch involved
      setHits([]);
      return;
    }

    let alive = true;
    const timer = window.setTimeout(async () => {
      const res = await fetch(`/api/adres?q=${encodeURIComponent(query)}`).catch(
        () => null
      );
      const data = await res?.json().catch(() => null);
      if (!alive) return;
      setHits(Array.isArray(data?.hits) ? data.hits : []);
      setOpen(true);
    }, 250);

    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [value, enabled]);

  // A click anywhere else puts the list away.
  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const choose = async (hit: Hit) => {
    setOpen(false);
    const res = await fetch(`/api/adres?id=${encodeURIComponent(hit.id)}`).catch(
      () => null
    );
    const data = await res?.json().catch(() => null);
    if (!data?.address) return;

    justPicked.current = true;
    const a = data.address as PickedAddress;
    onChange(`${a.street} ${a.houseNumber}`.trim());
    onPick(a);
    setHits([]);
  };

  return (
    <div ref={boxRef} className="relative">
      <input
        id={id}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => hits.length > 0 && setOpen(true)}
        autoComplete="street-address"
        className={className}
        placeholder="Begin te typen, bijv. Boompjesweg 1"
        role="combobox"
        aria-expanded={open && hits.length > 0}
        aria-autocomplete="list"
        aria-controls={`${id}-suggesties`}
      />

      {open && hits.length > 0 && (
        <ul
          id={`${id}-suggesties`}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-72 overflow-y-auto border border-line-strong bg-bone shadow-[0_18px_40px_rgba(0,0,0,0.12)]"
        >
          <li className="font-condensed border-b border-line px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-ink-muted">
            Suggesties
          </li>
          {hits.map((hit) => (
            <li key={hit.id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => void choose(hit)}
                className="block w-full border-b border-line px-3.5 py-3 text-left text-[14px] transition-colors duration-200 last:border-b-0 hover:bg-ivory"
              >
                {hit.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
