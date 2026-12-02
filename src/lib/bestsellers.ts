import "server-only";
import { unstable_cache } from "next/cache";

/**
 * What the shop has actually sold over the last thirty days.
 *
 * The home page's first grid used to open on whatever the catalogue
 * happened to list first, which is alphabetical — a football shirt nobody
 * especially wants, in the most valuable spot on the site. This asks
 * WooCommerce which products people are buying and puts those first.
 *
 * Thirty rolling days, not the calendar month: on the second of December
 * "this month" is two days of data and tells you nothing.
 *
 * It needs the REST key, and it is allowed to fail. Every caller treats
 * an empty list as "no opinion" and keeps the shop's own order, so a
 * missing key or an unreachable report never costs more than the
 * ordering.
 */

const BASE =
  process.env.WOO_SITE_URL?.replace(/\/$/, "") ?? "https://wp.hoodfash.com";

interface TopSeller {
  product_id: number;
  quantity: number;
}

const ymd = (date: Date) => date.toISOString().slice(0, 10);

async function fetchTopSellers(): Promise<number[]> {
  const key = process.env.WOO_CONSUMER_KEY;
  const secret = process.env.WOO_CONSUMER_SECRET;
  if (!key || !secret) return [];

  // The build must never reach for the live shop: every prerendered page
  // would open its own request, in workers that share no cache.
  if (process.env.NEXT_PHASE === "phase-production-build") return [];

  const now = new Date();
  const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const query = `date_min=${ymd(from)}&date_max=${ymd(now)}&per_page=40`;

  try {
    const res = await fetch(
      `${BASE}/wp-json/wc/v3/reports/top_sellers?${query}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return [];

    const body = (await res.json()) as TopSeller[];
    if (!Array.isArray(body)) return [];

    return body
      .filter((row) => row?.product_id && row.quantity > 0)
      .sort((a, b) => b.quantity - a.quantity)
      .map((row) => row.product_id);
  } catch {
    return [];
  }
}

/**
 * Cached for an hour. Keyed on the deployment, because Next's data cache
 * outlives a deploy and a change to how this is fetched would otherwise
 * stay invisible until the old entry expired.
 */
const cached = unstable_cache(
  fetchTopSellers,
  ["top-sellers", process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
  { tags: ["catalogue"], revalidate: 3600 }
);

/** Product ids, best selling first. Empty when the shop cannot say. */
export async function getBestsellerIds(): Promise<number[]> {
  return cached();
}
