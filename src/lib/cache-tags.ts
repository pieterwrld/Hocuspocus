import "server-only";
import { revalidateTag } from "next/cache";

/**
 * Dropping every cached view of the shop, from anywhere.
 *
 * Two mistakes lived here, and together they meant nothing the shop did
 * ever showed up on its own.
 *
 * The first was tags. `woo` tags the HTTP requests to the shop,
 * `catalogue` tags the shaped result built from them. Clearing only the
 * second rebuilt the result and handed it the same stale response from
 * the first.
 *
 * The second was the function. `updateTag` only works inside a Server
 * Action — in a Route Handler it throws. The webhook and the
 * product-publishing route are both Route Handlers, so both were
 * erroring rather than refreshing, and a webhook that keeps returning
 * 500 is one WooCommerce eventually switches off by itself.
 *
 * `revalidateTag` is allowed in Server Actions and Route Handlers alike,
 * so one function serves both. `{ expire: 0 }` means no stale content is
 * served: the next request waits for the real answer. That is the point
 * — a price or a new product has to be right the moment someone looks,
 * not a quarter of an hour later.
 */
export const CATALOGUE_TAGS = ["woo", "catalogue"] as const;

/** Drops every cached view of the shop, so the next read is the real one. */
export function refreshCatalogue(): void {
  for (const tag of CATALOGUE_TAGS) revalidateTag(tag, { expire: 0 });
}
