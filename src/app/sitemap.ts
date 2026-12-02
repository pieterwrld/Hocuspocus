import type { MetadataRoute } from "next";
import { getCatalogue } from "@/lib/catalogue";
import { categoryTiles } from "@/data/site";
import { SITE_URL } from "@/lib/site-url";

/**
 * Every address worth finding, in one file.
 *
 * There was no sitemap, so the only way into the catalogue was by
 * following links from the home page — and the grids are built in the
 * browser, so a crawler following links sees far less than a person
 * does. Four hundred and odd product pages were effectively invisible.
 *
 * Regenerated hourly from the live catalogue, so a product added in
 * WooCommerce turns up here on its own.
 */
export const revalidate = 3600;

const GROUPS = ["mannen", "dames", "accessoires", "nieuw", "best-verkocht", "80-sale"];

const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/collectie", priority: 0.9 },
  { path: "/over-ons", priority: 0.5 },
  { path: "/maattabel", priority: 0.5 },
  { path: "/veilig-betalen", priority: 0.4 },
  { path: "/verzendbeleid", priority: 0.4 },
  { path: "/retourbeleid", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const base: MetadataRoute.Sitemap = PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified: now,
    changeFrequency: page.path === "/" ? "daily" : "monthly",
    priority: page.priority,
  }));

  // Collections: the shop's own category tiles plus the groups the nav
  // uses, which are pages in their own right.
  const slugs = new Set([...GROUPS, ...categoryTiles.map((t) => t.slug)]);
  const collections: MetadataRoute.Sitemap = [...slugs].map((slug) => ({
    url: `${SITE_URL}/collectie/${slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // A sitemap that cannot be built must not take the whole page down with
  // it: without the shop, the fixed pages above are still worth serving.
  let products: MetadataRoute.Sitemap = [];
  try {
    const { products: live } = await getCatalogue();
    products = live.map((product) => ({
      url: `${SITE_URL}/product/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: product.salePrice !== null ? 0.8 : 0.6,
    }));
  } catch {
    products = [];
  }

  return [...base, ...collections, ...products];
}
