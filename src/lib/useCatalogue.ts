"use client";

import { useEffect, useState } from "react";
import { products as bundled, type Product } from "@/data/products";

/**
 * The live catalogue for client-only surfaces (search, the cart's upsells).
 *
 * One fetch is shared by every caller through a module-level promise, so
 * opening search and then the cart does not hit the route twice. Until it
 * lands, callers get the bundled catalogue, which means those surfaces are
 * never empty and never block on the network.
 */

let cache: Product[] | null = null;
let inFlight: Promise<Product[]> | null = null;

function load(): Promise<Product[]> {
  if (cache) return Promise.resolve(cache);
  if (inFlight) return inFlight;

  inFlight = fetch("/api/catalogus")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const list: Product[] = Array.isArray(data?.products)
        ? data.products
        : bundled;
      cache = list;
      return list;
    })
    .catch(() => bundled)
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

/** Pass `active` so the fetch only starts once the surface is opened. */
export function useCatalogue(active = true): Product[] {
  const [list, setList] = useState<Product[]>(cache ?? bundled);

  useEffect(() => {
    if (!active || cache) return;
    let alive = true;
    load().then((loaded) => {
      if (alive) setList(loaded);
    });
    return () => {
      alive = false;
    };
  }, [active]);

  return list;
}
