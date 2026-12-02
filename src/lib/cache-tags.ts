import "server-only";
import { updateTag } from "next/cache";

/**
 * The catalogue is cached at two levels, and clearing one without the
 * other does nothing at all.
 *
 * `woo` tags the actual HTTP requests to the shop. `catalogue` tags the
 * shaped result built from them. For fifteen minutes everything the
 * webhook and the admin panel did was invisible: they cleared the
 * shaped result, it was rebuilt, and the rebuild was served the same
 * stale response from the request cache underneath.
 *
 * So there is one function, and everything that changes the shop calls
 * it. Adding a third cache means adding it here, not remembering to.
 */
export const CATALOGUE_TAGS = ["woo", "catalogue"] as const;

/** Drops every cached view of the shop, so the next read is the real one. */
export function refreshCatalogue(): void {
  for (const tag of CATALOGUE_TAGS) updateTag(tag);
}
