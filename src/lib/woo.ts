import "server-only";
import { CLIENT_UA } from "./client-ua";

/**
 * Read-only client for the WooCommerce Store API on the live shop.
 *
 * Everything here is unauthenticated and never writes, so the running
 * WordPress installation is untouched. Wordfence sits in front of it, so
 * responses are cached hard rather than fetched per request.
 */

const BASE =
  process.env.WOO_STORE_URL?.replace(/\/$/, "") ??
  "https://wp.hoodfash.com/wp-json/wc/store/v1";

export const WOO_SITE =
  process.env.WOO_SITE_URL?.replace(/\/$/, "") ?? "https://wp.hoodfash.com";

/** Long enough to stay well clear of Wordfence rate limiting. */
const REVALIDATE = Number(process.env.WOO_REVALIDATE ?? 900);

export interface WooImage {
  id: number;
  src: string;
  thumbnail: string;
  alt: string;
}

export interface WooCategoryRef {
  id: number;
  name: string;
  slug: string;
  link: string;
}

interface WooPrices {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_minor_unit: number;
  currency_code: string;
}

interface WooAddToCart {
  text: string;
  description: string;
  url: string;
  minimum: number;
  maximum: number;
}

/** Raw Store API product, trimmed to the fields we actually read. */
interface WooRaw {
  id: number;
  name: string;
  slug: string;
  parent: number;
  type: string;
  permalink: string;
  description: string;
  short_description: string;
  on_sale: boolean;
  prices: WooPrices;
  images: WooImage[];
  categories: WooCategoryRef[];
  variations: { id: number; attributes: { name: string; value: string }[] }[];
  attributes: {
    id: number;
    name: string;
    taxonomy: string | null;
    has_variations: boolean;
    terms: { id: number; name: string; slug: string }[];
  }[];
  is_purchasable: boolean;
  is_in_stock: boolean;
  variation?: string;
  add_to_cart: WooAddToCart;
}

export interface WooVariant {
  id: number;
  /** The size label as the shop spells it, e.g. "L" or "42". */
  label: string;
  price: number;
  inStock: boolean;
  /** Units the shop will actually sell right now, when it reveals that. */
  maximum: number;
  /** Classic add-to-cart URL the Store API hands us, used for checkout. */
  addToCartUrl: string;
  image?: string;
}

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  description: string;
  shortDescription: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  images: string[];
  categories: WooCategoryRef[];
  categorySlugs: string[];
  brand: string;
  inStock: boolean;
  isVariable: boolean;
  /** Size label to the variation id WooCommerce buys it by. */
  sizeIds: Record<string, number>;
  /** Only the sizes that genuinely exist as variations. */
  variants: WooVariant[];
  /**
   * Size labels straight off the product's own `variations` array. The
   * attribute's `terms` over-advertise what was ever offered, while this
   * lists what WooCommerce actually built, and it costs no extra request —
   * which matters on a listing of hundreds of products. Per-size stock
   * still needs `variants`, which only a product page fetches.
   */
  sizes: string[];
  /** The form key a variation needs at checkout, e.g. `attribute_maat`. */
  sizeAttributeKey: string;
  addToCartUrl: string;
}

export interface WooCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  count: number;
  image: string | null;
  permalink: string;
}

/**
 * WordPress returns titles HTML-encoded, and sometimes doubly so, which is
 * why "TRUIEN &amp;amp; HOODIES" shows up. Decode until it stops changing.
 */
function decodeEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };
  let out = value;
  for (let pass = 0; pass < 3; pass++) {
    const next = out.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, body: string) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        return String.fromCodePoint(parseInt(body.slice(2), 16));
      }
      if (body.startsWith("#")) {
        return String.fromCodePoint(parseInt(body.slice(1), 10));
      }
      return named[body.toLowerCase()] ?? whole;
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

/** Prices arrive as strings in minor units, so "12000" is €120,00. */
function toMajor(value: string, minorUnit: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return n / 10 ** minorUnit;
}

/**
 * One read from the shop, tried again when it is merely busy.
 *
 * The host answers a burst with a bare 503 and then serves the very same
 * request a moment later. Treating that first refusal as "this product
 * does not exist" is how a checkout quietly dropped three of someone's
 * four items and asked them to pay for the one that survived.
 *
 * So a 429, a 503 or a dropped connection is retried; a 404 is not,
 * because that is the shop answering rather than refusing.
 */
async function wooFetch<T>(path: string, revalidate = REVALIDATE): Promise<T | null> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) await sleep(400 * attempt);
    try {
      const res = await fetch(`${BASE}${path}`, {
        headers: { Accept: "application/json", "User-Agent": CLIENT_UA },
        next: { revalidate, tags: ["woo"] },
      });
      const text = await res.text();

      if (res.ok) {
        try {
          return JSON.parse(text) as T;
        } catch {
          // A 200 that is not JSON is a page, not an answer.
          continue;
        }
      }

      /**
       * The host's bot protection answers with an HTML captcha page and a
       * 403. WooCommerce only ever answers in JSON, so anything else never
       * reached it and is worth asking again — which is almost always
       * enough, because the protection lets go within seconds.
       *
       * A refusal that is JSON is the shop speaking, and will not change.
       */
      const spoke = text.trimStart().startsWith("{") || text.trimStart().startsWith("[");
      if (spoke && res.status < 500 && res.status !== 429) return null;
    } catch {
      // Connection trouble is worth another try.
    }
  }
  // The live shop being unreachable must never take the storefront down.
  return null;
}

/** The shop keeps brands as a taxonomy; fall back to the first word of the name. */
/**
 * The shop's brands, longest first so "Canada Goose" wins over "Canada"
 * and "Loro Piana" over "Loro". Taken from the brand filter the live shop
 * shows on its own listings.
 */
export const KNOWN_BRANDS = [
  "Canada Goose", "Louis Vuitton", "Loro Piana", "Stone Island", "Off White",
  "Off-White", "New Balance", "Saint Laurent", "Bottega Veneta", "Palm Angels",
  "Trapstar", "Represent", "Parajumpers", "Balenciaga", "Burberry", "Moncler",
  "Jacquemus", "Dsquared2", "Essentials", "Corteiz", "Hermès", "Hermes",
  "Jordan", "Lacoste", "Chanel", "Stussy", "Stüssy", "Amiri", "Prada",
  "Gucci", "Dior", "Nike", "Ralph Lauren", "Polo Ralph Lauren", "Alo",
  "Ami", "Arcteryx", "Arc'teryx", "The North Face", "Versace", "Fendi",
  "Givenchy", "Valentino", "Armani", "Boss", "Tommy Hilfiger", "Adidas",
  "Puma", "Rolex", "Cartier", "Casablanca", "Rhude", "Supreme",
].sort((a, b) => b.length - a.length);

function brandOf(raw: WooRaw): string {
  const brands = (raw as unknown as { brands?: { name: string }[] }).brands;
  if (brands?.length) return decodeEntities(brands[0].name);

  // The shop leaves the brand taxonomy empty, so it has to come out of the
  // title. Taking the first word turned "Canada Goose Macmillan" into the
  // brand "Canada", which read as a mistake on every card.
  const name = decodeEntities(raw.name);
  const lower = name.toLowerCase();
  const hit = KNOWN_BRANDS.find((b) => lower.startsWith(b.toLowerCase()));
  if (hit) return hit;

  return name.split(/[\s\u2013-]+/)[0] ?? "";
}

/**
 * The form field WooCommerce expects for a variation, derived from the
 * attribute that drives it. This shop calls it "Maat", so the key is
 * `attribute_maat` — posting `attribute_size` would simply be ignored and
 * the line would land in the cart without its size.
 */
function sizeAttributeKey(raw: WooRaw): string {
  const attr = raw.attributes?.find((a) => a.has_variations) ?? raw.attributes?.[0];
  if (!attr) return "attribute_size";
  const slug = (attr.taxonomy ?? attr.name ?? "size")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `attribute_${slug || "size"}`;
}

/**
 * Which variation belongs to which size, straight from the list pass.
 *
 * The shop already tells us this on every product in the catalogue, and
 * it only ever lists variations that are in stock. Keeping it means the
 * checkout can turn "this slug, size M" into the id WooCommerce wants
 * without asking the shop a single question — which is what it used to
 * do, once per size, at the worst possible moment.
 */
function sizeIdsOf(raw: WooRaw): Record<string, number> {
  const out: Record<string, number> = {};
  for (const v of raw.variations ?? []) {
    const label = decodeEntities(v.attributes?.[0]?.value ?? "").trim();
    if (label && !(label in out)) out[label] = v.id;
  }
  return out;
}

/** The size of each real variation, in the order WooCommerce lists them. */
function sizeLabels(raw: WooRaw): string[] {
  const labels = (raw.variations ?? [])
    .map((v) => v.attributes?.[0]?.value ?? "")
    .map((v) => decodeEntities(v).trim())
    .filter(Boolean);
  return [...new Set(labels)];
}

function normalise(raw: WooRaw, variants: WooVariant[] = []): WooProduct {
  const unit = raw.prices.currency_minor_unit ?? 2;
  return {
    id: raw.id,
    name: decodeEntities(raw.name),
    slug: raw.slug,
    permalink: raw.permalink,
    description: raw.description ?? "",
    shortDescription: raw.short_description ?? "",
    price: toMajor(raw.prices.price, unit),
    regularPrice: toMajor(raw.prices.regular_price, unit),
    onSale: Boolean(raw.on_sale),
    images: raw.images?.map((i) => i.src) ?? [],
    categories: (raw.categories ?? []).map((c) => ({
      ...c,
      name: decodeEntities(c.name),
    })),
    categorySlugs: (raw.categories ?? []).map((c) => c.slug),
    brand: brandOf(raw),
    inStock: Boolean(raw.is_in_stock),
    isVariable: raw.type === "variable",
    variants,
    sizes: variants.length
      ? variants.map((v) => v.label)
      : sizeLabels(raw),
    sizeIds: sizeIdsOf(raw),
    sizeAttributeKey: sizeAttributeKey(raw),
    addToCartUrl: raw.add_to_cart?.url ?? raw.permalink,
  };
}

export async function getCategories(): Promise<WooCategory[]> {
  const raw = await wooFetch<
    {
      id: number;
      name: string;
      slug: string;
      parent: number;
      count: number;
      image: { src: string } | null;
      permalink: string;
    }[]
  >("/products/categories?per_page=100");
  if (!raw) return [];
  return raw.map((c) => ({
    id: c.id,
    name: decodeEntities(c.name),
    slug: c.slug,
    parent: c.parent,
    count: c.count,
    image: c.image?.src ?? null,
    permalink: c.permalink,
  }));
}

interface ListOptions {
  perPage?: number;
  page?: number;
  category?: string;
  search?: string;
  orderby?: "date" | "price" | "popularity" | "title";
  order?: "asc" | "desc";
}

export async function listProducts(opts: ListOptions = {}): Promise<WooProduct[]> {
  const params = new URLSearchParams({
    per_page: String(opts.perPage ?? 24),
    page: String(opts.page ?? 1),
  });
  if (opts.category) params.set("category", opts.category);
  if (opts.search) params.set("search", opts.search);
  if (opts.orderby) params.set("orderby", opts.orderby);
  if (opts.order) params.set("order", opts.order);

  const raw = await wooFetch<WooRaw[]>(`/products?${params}`);
  if (!raw) return [];
  // Listing pages do not need per-size stock, so variations stay unfetched.
  return raw.filter((p) => p.type !== "variation").map((p) => normalise(p));
}

/**
 * A variable product advertises every size its attribute ever had, but only
 * the entries in `variations` can actually be bought, so the picker is built
 * from those. Each one is a product in its own right.
 */
/**
 * Every published product, paged 100 at a time. One cached pass feeds the
 * home page, the collections and the search, so a visitor never waits on
 * the live shop and Wordfence never sees a burst.
 */
/**
 * The fields the catalogue actually reads.
 *
 * A full product carries its long description, its attribute terms and
 * every image size. Over twelve pages of a thousand-odd products that
 * is megabytes nobody looks at, so only what `normalise` touches is
 * asked for.
 */
const LIST_FIELDS = [
  "id", "name", "slug", "permalink", "short_description", "prices",
  "on_sale", "images", "categories", "is_in_stock", "type",
  "variations", "attributes", "add_to_cart", "brands",
].join(",");

/**
 * Which products count as catalogue is the shop's decision, not ours.
 *
 * No stock filter is sent on purpose. WooCommerce has "hide out of
 * stock items from the catalogue" switched on, so the Store API returns
 * the 462 in stock and withholds the 736 published but sold out — and
 * that is the shop owner's setting, made in WooCommerce, which this
 * site should follow rather than second-guess.
 *
 * Should sold-out products ever need to show, it is one setting in
 * WooCommerce and nothing here has to change: the product page already
 * renders a sold-out run with the back-in-stock form on each size.
 */

export interface AllProducts {
  products: WooProduct[];
  /** What the shop says it has, so a short read is noticeable. */
  reportedTotal: number;
  /** False when a page failed and the list is therefore incomplete. */
  complete: boolean;
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * One page, plus the shop's own total from the response headers.
 *
 * Tried twice. This shop's host answers a burst of queries over its
 * order and product tables with a bare 503, and a single failed page
 * used to become a catalogue that was a fifth of the real one — served
 * to customers for a quarter of an hour, with no sign anything was
 * wrong. A second attempt a second later gets almost all of those back.
 */
async function productPage(
  page: number,
  perPage: number
): Promise<{ raw: WooRaw[] | null; total: number }> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (attempt > 0) await sleep(1200);
    try {
      const res = await fetch(
        `${BASE}/products?per_page=${perPage}&page=${page}&orderby=menu_order&order=asc&_fields=${LIST_FIELDS}`,
        {
          headers: { Accept: "application/json", "User-Agent": CLIENT_UA },
          next: { revalidate: REVALIDATE, tags: ["woo"] },
        }
      );
      if (!res.ok) continue;
      return {
        raw: (await res.json()) as WooRaw[],
        total: Number(res.headers.get("x-wp-total") ?? 0),
      };
    } catch {
      // Try once more before giving up on this page.
    }
  }
  return { raw: null, total: 0 };
}

/**
 * Every published product, in the shop's own catalogue order.
 *
 * Paged a hundred at a time, and the pages after the first go out
 * together: a thousand products is twelve pages, and twelve trips taken
 * one after another is most of a minute that every visitor would wait
 * for on a cold cache.
 */
export async function listAllProducts(max = 4000): Promise<AllProducts> {
  const perPage = 100;
  const first = await productPage(1, perPage);

  if (!first.raw) {
    return { products: [], reportedTotal: 0, complete: false };
  }

  const reportedTotal = first.total || first.raw.length;
  const pages = Math.min(
    Math.ceil(reportedTotal / perPage),
    Math.ceil(max / perPage)
  );

  /**
   * Two pages at a time, not all of them at once.
   *
   * Firing every remaining page together is what tipped this shop over:
   * five simultaneous queries across a quarter of a million rows of
   * product meta, on a host that had already throttled the site once
   * that day. Two in flight keeps the whole read well under a second
   * per page of wall time while leaving the shop room to answer anything
   * else — a customer browsing, an order coming in.
   */
  const rest: { raw: WooRaw[] | null; total: number }[] = [];
  const remaining = Math.max(0, pages - 1);
  for (let start = 0; start < remaining; start += 2) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(2, remaining - start) }, (_, i) =>
        productPage(start + i + 2, perPage)
      )
    );
    rest.push(...batch);
  }

  const out: WooProduct[] = [];
  let complete = true;

  for (const page of [first, ...rest]) {
    if (!page.raw) {
      // Say so rather than quietly returning a short catalogue: that is
      // exactly how two thirds of this shop went missing unnoticed.
      complete = false;
      continue;
    }
    for (const item of page.raw) {
      if (item.type !== "variation") out.push(normalise(item));
    }
  }

  return { products: out, reportedTotal, complete };
}

/**
 * Every size of one product, three at a time.
 *
 * This used to ask for all twenty-four at once. Four products in a
 * basket then meant the better part of a hundred simultaneous requests
 * at the moment someone pressed checkout — on a shop whose host refuses
 * a burst outright. The checkout was generating the very failure it
 * then blamed on the products.
 */
async function getVariants(raw: WooRaw): Promise<WooVariant[]> {
  if (!raw.variations?.length) return [];
  const wanted = raw.variations.slice(0, 24);
  const results: (WooVariant | null)[] = [];

  for (let start = 0; start < wanted.length; start += 3) {
    const batch = await Promise.all(
      wanted.slice(start, start + 3).map(async (v): Promise<WooVariant | null> => {
      const child = await wooFetch<WooRaw>(`/products/${v.id}`);
      if (!child) return null;
      const unit = child.prices.currency_minor_unit ?? 2;
      const label =
        v.attributes?.[0]?.value ??
        child.variation?.split(":").pop()?.trim() ??
        String(v.id);
      return {
        id: child.id,
        label,
        price: toMajor(child.prices.price, unit),
        inStock: Boolean(child.is_in_stock),
        maximum: child.add_to_cart?.maximum ?? 0,
        addToCartUrl: child.add_to_cart?.url ?? child.permalink,
        image: child.images?.[0]?.src,
      };
      })
    );
    results.push(...batch);
  }
  return results.filter((v): v is WooVariant => v !== null && v.inStock);
}

export async function getProduct(slug: string): Promise<WooProduct | null> {
  const found = await wooFetch<WooRaw[]>(
    `/products?slug=${encodeURIComponent(slug)}&per_page=5`
  );
  if (!found?.length) return null;

  // A slug can match both a variation and its parent; pick the parent.
  let raw = found.find((p) => p.type !== "variation") ?? null;

  if (!raw && found[0].parent) {
    raw = await wooFetch<WooRaw>(`/products/${found[0].parent}`);
    if (raw?.type === "variation") raw = null;
  }

  if (!raw) return null;
  return normalise(raw, await getVariants(raw));
}

/** True when the live shop answered, used to decide on falling back. */
export async function wooReachable(): Promise<boolean> {
  const res = await wooFetch<unknown[]>("/products?per_page=1", 300);
  return Array.isArray(res) && res.length > 0;
}

/* ------------------------------------------------------------------ *
 * How the shop is feeling
 * ------------------------------------------------------------------ */

export interface ShopPulse {
  /** True when the shop answered at all. */
  ok: boolean;
  /** How long it took, in milliseconds. */
  ms: number;
  /** What it answered with, 0 when nothing came back. */
  status: number;
}

/**
 * One small, honest request to the shop, timed.
 *
 * Every outage this week was found the same way: a customer wrote, or
 * the site fell over. By then it had been going for hours. Twice it was
 * a background job in WordPress chewing the database with nobody
 * watching — once an image-regeneration batch firing thousands of
 * requests at itself, which is invisible until the server gives up.
 *
 * A number on the panel turns that into something you notice. Under a
 * second is the shop at rest. Four seconds means something is running.
 *
 * Deliberately not routed through `wooFetch`: that retries, which is
 * right for a page a customer is waiting on and wrong for a
 * measurement. A retried request would quietly hide the very trouble
 * this is here to show.
 */
export async function measureShop(): Promise<ShopPulse> {
  const started = Date.now();
  try {
    const res = await fetch(`${BASE}/products?per_page=1&_fields=id`, {
      headers: { Accept: "application/json", "User-Agent": CLIENT_UA },
      cache: "no-store",
    });
    await res.text();
    return { ok: res.ok, ms: Date.now() - started, status: res.status };
  } catch {
    return { ok: false, ms: Date.now() - started, status: 0 };
  }
}
