import "server-only";
import { head, put } from "@vercel/blob";
import { unstable_cache, updateTag } from "next/cache";

export const CONTENT_TAG = "site-content";
const BLOB_PATH = "content/site.json";

export interface SizeChart {
  id: string;
  name: string;
  /** First column is the size label, the rest are measurements. */
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface ProductOverride {
  /** Hide from the storefront without touching WooCommerce. */
  hidden?: boolean;
  /** Overrides the chart the product would inherit from its category. */
  sizeChartId?: string;
  /** Replaces the badge the catalogue would otherwise derive. */
  badge?: string;
}

export interface SiteContent {
  updatedAt: string;
  /** Editable copy, keyed by a stable slot id such as "home.hero.1.lead". */
  texts: Record<string, string>;
  /** Replaced imagery, slot id to blob URL. */
  images: Record<string, string>;
  /** Product slugs in display order; anything missing sorts after these. */
  productOrder: string[];
  /**
   * The same, but per collection: category slug to the product slugs that
   * should lead it. One global order could never say that a winter coat
   * belongs at the top of Winterjassen and nowhere near the front of the
   * shop, which is exactly what a shop wants to say.
   *
   * A category with no entry here simply follows the global order.
   */
  categoryOrder: Record<string, string[]>;
  /**
   * The product the home page features as deal of the week.
   *
   * A setting rather than a constant in the code, because it changes
   * weekly and nobody should need a deploy for it — and because the
   * panel can then warn when the chosen product has left the catalogue
   * instead of the page quietly showing a different one.
   */
  featuredSlug: string;
  productOverrides: Record<string, ProductOverride>;
  sizeCharts: SizeChart[];
  /** Category slug to size chart id. */
  categorySizeChart: Record<string, string>;
}

const CLOTHING_CHART: SizeChart = {
  id: "kleding",
  name: "Kleding en jassen",
  note: "Meet rond het breedste punt van je borst en je natuurlijke taille.",
  columns: ["Maat", "Borst (cm)", "Taille (cm)", "Lengte (cm)"],
  rows: [
    ["S", "88 - 94", "74 - 80", "168 - 176"],
    ["M", "95 - 101", "81 - 87", "174 - 182"],
    ["L", "102 - 108", "88 - 94", "180 - 188"],
    ["XL", "109 - 115", "95 - 101", "186 - 193"],
    ["XXL", "116 - 124", "102 - 110", "190 - 198"],
  ],
};

const JEANS_CHART: SizeChart = {
  id: "jeans",
  name: "Jeans en broeken",
  note: "De maat staat voor de taillewijdte in inches.",
  columns: ["Maat", "Taille (cm)", "Heup (cm)", "NL-maat"],
  rows: [
    ["28", "71 - 74", "88 - 91", "44"],
    ["30", "76 - 79", "93 - 96", "46"],
    ["32", "81 - 84", "98 - 101", "48"],
    ["34", "86 - 89", "103 - 106", "50"],
    ["36", "91 - 94", "108 - 111", "52"],
  ],
};

const SHOE_CHART: SizeChart = {
  id: "schoenen",
  name: "Schoenen",
  note: "Meet je voet staand, van hiel tot langste teen, aan het eind van de dag.",
  columns: ["EU", "UK", "US", "Voetlengte (cm)"],
  rows: [
    ["40", "6,5", "7", "25,0"],
    ["41", "7,5", "8", "25,7"],
    ["42", "8", "8,5", "26,4"],
    ["43", "9", "9,5", "27,1"],
    ["44", "9,5", "10", "27,8"],
    ["45", "10,5", "11", "28,5"],
  ],
};

/** Categories inherit a chart unless the product overrides it. */
const DEFAULT_CATEGORY_CHART: Record<string, string> = {
  winterjassen: "kleding",
  "winterjassen-dames": "kleding",
  tussenjassen: "kleding",
  zomerjassen: "kleding",
  bodywarmers: "kleding",
  trainingspakken: "kleding",
  "truien-hoodies": "kleding",
  hoodies: "kleding",
  truien: "kleding",
  "t-shirts": "kleding",
  "high-end-shirts": "kleding",
  voetbalshirts: "kleding",
  kids: "kleding",
  jeans: "jeans",
  "schoenen-heren": "schoenen",
  "schoenen-dames": "schoenen",
  "slippers-sandalen": "schoenen",
};

export const EMPTY_CONTENT: SiteContent = {
  updatedAt: new Date(0).toISOString(),
  texts: {},
  images: {},
  productOrder: [],
  categoryOrder: {},
  featuredSlug: "moncler-vezere-winterjas",
  productOverrides: {},
  sizeCharts: [CLOTHING_CHART, JEANS_CHART, SHOE_CHART],
  categorySizeChart: DEFAULT_CATEGORY_CHART,
};

export const hasBlobStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function readContent(): Promise<SiteContent> {
  if (!hasBlobStore()) return EMPTY_CONTENT;
  try {
    const meta = await head(BLOB_PATH);
    const res = await fetch(meta.url, { cache: "no-store" });
    if (!res.ok) return EMPTY_CONTENT;
    const stored = (await res.json()) as Partial<SiteContent>;
    // Merge so a document written by an older build still loads.
    return { ...EMPTY_CONTENT, ...stored };
  } catch {
    // No document yet, or the store is unreachable: fall back to defaults.
    return EMPTY_CONTENT;
  }
}

/** Cached across requests; writes bust it through CONTENT_TAG. */
export const getContent = unstable_cache(readContent, ["site-content"], {
  tags: [CONTENT_TAG],
  revalidate: 60,
});

export async function saveContent(next: SiteContent): Promise<void> {
  if (!hasBlobStore()) {
    throw new Error(
      "Geen Blob-opslag gekoppeld. Zet BLOB_READ_WRITE_TOKEN in de omgeving."
    );
  }
  const payload: SiteContent = { ...next, updatedAt: new Date().toISOString() };
  await put(BLOB_PATH, JSON.stringify(payload, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  // updateTag drops the cached copy straight away, so an edit made in the
  // panel is visible on the storefront on the very next request.
  updateTag(CONTENT_TAG);
}

/** Applies a partial update without clobbering fields written elsewhere. */
export async function patchContent(
  patch: Partial<SiteContent>
): Promise<SiteContent> {
  const current = await readContent();
  const next: SiteContent = { ...current, ...patch };
  await saveContent(next);
  return next;
}

/** Product override first, then its categories, then nothing. */
export function resolveSizeChart(
  content: SiteContent,
  productSlug: string,
  categorySlugs: string[]
): SizeChart | null {
  const byId = (id?: string) =>
    id ? (content.sizeCharts.find((c) => c.id === id) ?? null) : null;

  const override = byId(content.productOverrides[productSlug]?.sizeChartId);
  if (override) return override;

  for (const slug of categorySlugs) {
    const chart = byId(content.categorySizeChart[slug]);
    if (chart) return chart;
  }
  return null;
}

/** Looks up edited copy, falling back to whatever the code ships with. */
export function text(
  content: SiteContent,
  slot: string,
  fallback: string
): string {
  const value = content.texts[slot];
  return value && value.trim() ? value : fallback;
}

/** Looks up a replaced image, falling back to the original. */
export function image(
  content: SiteContent,
  slot: string,
  fallback: string
): string {
  return content.images[slot] || fallback;
}
