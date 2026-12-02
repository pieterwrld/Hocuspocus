import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

/**
 * There was no robots file at all, so every crawler was left to guess —
 * including about the pages that should never be indexed.
 *
 * What is kept out is everything that is personal, transactional or
 * infinite: the admin panel, a checkout mid-flow, a thank-you page that
 * carries an order key in its URL, and the API. The shop itself is wide
 * open, which is the point.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/beheer",
          "/beheer/",
          "/afrekenen",
          "/bedankt",
          "/cart",
          "/mijn-account",
          "/api/",
          "/live",
          // WordPress is reachable through this host for old images and
          // feeds, but it is not a second shop for Google to index.
          "/wp-admin",
          "/wp-json/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
