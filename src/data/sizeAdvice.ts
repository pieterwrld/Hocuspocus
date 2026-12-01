/**
 * Size advice: body measurements for clothing, brand conversion for shoes.
 *
 * The clothing logic scores every row of a chart by how far the customer sits
 * outside it, rather than looking for a range that contains them, so someone
 * between two rows still gets an answer instead of nothing.
 */

export type Build = -1 | 0 | 1;

export interface BodyChartRow {
  size: string;
  /** Inclusive height range in centimetres. */
  h: [number, number];
  /** Inclusive weight range in kilos. */
  w: [number, number];
}

export interface BodyChart {
  id: string;
  name: string;
  fit: string;
  /** Positive when the model runs small, so the advice moves up a size. */
  shift: number;
  rows: BodyChartRow[];
}

export const SLIDERS = {
  height: { min: 160, max: 205, start: 180, step: 1 },
  weight: { min: 50, max: 125, start: 80, step: 1 },
} as const;

const JACKETS: BodyChart = {
  id: "jassen",
  name: "Jassen",
  fit: "Valt normaal",
  shift: 0,
  rows: [
    { size: "S", h: [165, 178], w: [60, 76] },
    { size: "M", h: [179, 185], w: [77, 82] },
    { size: "L", h: [185, 192], w: [83, 90] },
    { size: "XL", h: [186, 198], w: [88, 100] },
  ],
};

/** Knitwear is cut a touch roomier than a jacket, so the ranges overlap more. */
const KNITWEAR: BodyChart = {
  id: "truien",
  name: "Truien en hoodies",
  fit: "Valt ruim",
  shift: 0,
  rows: [
    { size: "S", h: [163, 176], w: [58, 72] },
    { size: "M", h: [175, 184], w: [71, 81] },
    { size: "L", h: [183, 191], w: [80, 92] },
    { size: "XL", h: [188, 199], w: [90, 104] },
    { size: "XXL", h: [190, 205], w: [102, 120] },
  ],
};

/** Jersey sits closest to the body, so the bands are the tightest of the three. */
const TSHIRTS: BodyChart = {
  id: "t-shirts",
  name: "T-shirts",
  fit: "Valt normaal",
  shift: 0,
  rows: [
    { size: "S", h: [165, 177], w: [60, 71] },
    { size: "M", h: [176, 184], w: [70, 80] },
    { size: "L", h: [183, 190], w: [79, 90] },
    { size: "XL", h: [188, 197], w: [89, 102] },
    { size: "XXL", h: [190, 205], w: [100, 118] },
  ],
};

export const bodyCharts: BodyChart[] = [JACKETS, KNITWEAR, TSHIRTS];

/** Category slug to chart. Anything unlisted gets no body advisor. */
const CHART_BY_CATEGORY: Record<string, BodyChart> = {
  winterjassen: JACKETS,
  "winterjassen-dames": JACKETS,
  tussenjassen: JACKETS,
  zomerjassen: JACKETS,
  bodywarmers: JACKETS,
  "truien-hoodies": KNITWEAR,
  truien: KNITWEAR,
  hoodies: KNITWEAR,
  trainingspakken: KNITWEAR,
  "t-shirts": TSHIRTS,
  "high-end-shirts": TSHIRTS,
  voetbalshirts: TSHIRTS,
};

export const FOOTWEAR_SLUGS = new Set([
  "schoenen-heren",
  "schoenen-dames",
  "slippers-sandalen",
]);

/** Matches the slugify the collection and product pages already use. */
export const slugifyCategory = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function chartForCategories(slugs: string[]): BodyChart | null {
  for (const slug of slugs) {
    const chart = CHART_BY_CATEGORY[slug];
    if (chart) return chart;
  }
  return null;
}

export function isFootwear(slugs: string[]): boolean {
  return slugs.some((slug) => FOOTWEAR_SLUGS.has(slug));
}

const distance = (value: number, [low, high]: [number, number]) =>
  value < low ? low - value : value > high ? value - high : 0;

export interface Advice {
  size: string;
  row: BodyChartRow;
  /** The customer falls well outside every row, so this is a best guess. */
  outside: boolean;
  /** Two sizes that fit nearly as well, lower first. */
  between: [string, string] | null;
  /** Why the advice moved away from the nearest row. */
  reason: string | null;
}

export function adviseFromChart(
  height: number,
  weight: number,
  build: Build,
  chart: BodyChart
): Advice {
  // Weight counts double: it separates the sizes far better than height does.
  const scores = chart.rows.map(
    (row) => distance(weight, row.w) * 2 + distance(height, row.h)
  );

  let base = 0;
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] < scores[base]) base = i;
  }

  const offset = build + chart.shift;
  const index = Math.min(chart.rows.length - 1, Math.max(0, base + offset));
  const outside = scores[base] > 14;

  let between: [string, string] | null = null;
  if (!outside) {
    const near = chart.rows.findIndex(
      (row, i) =>
        i !== base && distance(weight, row.w) <= 2 && distance(height, row.h) <= 4
    );
    if (near !== -1) {
      const low = Math.min(base, near);
      const high = Math.max(base, near);
      between = [chart.rows[low].size, chart.rows[high].size];
    }
  }

  let reason: string | null = null;
  if (build === 1) reason = "Atletisch of breed postuur: één maat groter.";
  else if (build === -1) reason = "Slank postuur: één maat kleiner.";
  else if (chart.shift > 0)
    reason = "Dit model valt klein, daarom één maat groter.";
  else if (chart.shift < 0)
    reason = "Dit model valt groot, daarom één maat kleiner.";

  return { size: chart.rows[index].size, row: chart.rows[index], outside, between, reason };
}

/* ---- Shoes ---------------------------------------------------------- */

export type ShoeBrand = "nike" | "adidas" | "new-balance";

export const SHOE_BRANDS: { id: ShoeBrand; label: string }[] = [
  { id: "nike", label: "Nike" },
  { id: "adidas", label: "Adidas" },
  { id: "new-balance", label: "New Balance" },
];

export interface ShoeRow {
  /** Nike and New Balance share this column, which the client confirmed. */
  nike: string;
  adidas: string;
  /** The size to order here. */
  ours: string;
}

/**
 * PROVISIONAL. The shop's shoes are sized on a Chinese last and run roughly a
 * size small against European brand sizing, which is the confusion this tool
 * exists to remove. Adidas sits about half a size above Nike for the same foot.
 *
 * This table is the knob to turn: replace these pairs once the client has
 * measured real insoles, and the whole advisor follows.
 */
export const shoeConversion: ShoeRow[] = [
  { nike: "39", adidas: "39,5", ours: "40" },
  { nike: "40", adidas: "40,5", ours: "41" },
  { nike: "41", adidas: "41,5", ours: "42" },
  { nike: "42", adidas: "42,5", ours: "43" },
  { nike: "43", adidas: "43,5", ours: "44" },
  { nike: "44", adidas: "44,5", ours: "45" },
  { nike: "45", adidas: "45,5", ours: "46" },
];

export function shoeSizesFor(brand: ShoeBrand): string[] {
  return shoeConversion.map((row) =>
    brand === "adidas" ? row.adidas : row.nike
  );
}

export function adviseShoeSize(
  brand: ShoeBrand,
  brandSize: string
): { size: string; note: string } | null {
  const row = shoeConversion.find((r) =>
    brand === "adidas" ? r.adidas === brandSize : r.nike === brandSize
  );
  if (!row) return null;

  const label = SHOE_BRANDS.find((b) => b.id === brand)?.label ?? "";
  return {
    size: row.ours,
    note: `Draag je maat ${brandSize} bij ${label}, dan is maat ${row.ours} bij ons de juiste. Onze schoenen vallen een maat kleiner.`,
  };
}
