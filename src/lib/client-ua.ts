/**
 * How this storefront names itself to the shop.
 *
 * Without a name every request from here arrives as a generic script,
 * indistinguishable in the shop's logs from the scrapers that have twice
 * taken it down — and impossible to let through a filter that keeps
 * those out. With one, the shop can allow this and refuse the rest, and
 * anyone reading an access log can see which traffic is ours.
 */
export const CLIENT_UA = "HOODFASH-Storefront/1.0 (+https://hoodfash.com)";
