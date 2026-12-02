/**
 * The one address this shop answers to.
 *
 * Everything Google and the social networks read is built from this:
 * canonical links, the sitemap, og:url and og:image. It was the Vercel
 * preview domain, which meant every page on hoodfash.com told Google its
 * real home was somewhere else — the one mistake that can keep a shop out
 * of its own search results.
 *
 * It is a plain constant rather than a request-time hostname on purpose.
 * The same page is served on hoodfash.com, new.hoodfash.com and a
 * deployment URL, and all three must name the apex as the original, or
 * they compete with each other for the same listings.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://hoodfash.com"
).replace(/\/$/, "");

/** An absolute URL for a path, for the places that cannot take a relative one. */
export const absolute = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
