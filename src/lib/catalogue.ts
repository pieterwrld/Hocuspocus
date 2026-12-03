import "server-only";
import { unstable_cache } from "next/cache";
import { getContent } from "@/lib/content";
import { listAllProducts, getProduct as getWooProduct, type WooProduct } from "@/lib/woo";
import { products as fallbackProducts, type Product } from "@/data/products";
import { readSnapshot, saveSnapshot } from "./catalogue-snapshot";

/**
 * The storefront's single source of products.
 *
 * It reads the live WooCommerce shop, lays the admin panel's overrides on
 * top, and hands back the same `Product` shape the components already use,
 * so nothing downstream has to know where a product came from. If the live
 * shop cannot be reached the bundled catalogue stands in, which means a
 * Wordfence hiccup slows the shop down rather than emptying it.
 *
 * Nothing here ever writes to WooCommerce.
 */

/** Merchandising labels the shop keeps as categories. */
const MERCH = new Set([
  "NIEUW",
  "BEST VERKOCHT",
  "-80% SALE",
  "80-SALE",
  "SALE",
]);

function toProduct(woo: WooProduct): Product {
  const onSale = woo.onSale && woo.regularPrice > woo.price;
  return {
    id: woo.id,
    name: woo.name,
    slug: woo.slug,
    image: woo.images[0] ?? "",
    gallery: woo.images.slice(1),
    regularPrice: onSale ? woo.regularPrice : woo.price,
    salePrice: onSale ? woo.price : null,
    categories: woo.categories.map((c) => c.name),
    brand: woo.brand,
    inStock: woo.inStock,
    sizes: woo.sizes,
    sizeIds: woo.sizeIds,
    sizeAttributeKey: woo.sizeAttributeKey,
    isVariable: woo.isVariable,
    badge: woo.categories.some((c) => MERCH.has(c.name.toUpperCase()))
      ? woo.categories.find((c) => MERCH.has(c.name.toUpperCase()))?.name
      : undefined,
  };
}

export interface Catalogue {
  products: Product[];
  /** False when the bundled catalogue is standing in for the live shop. */
  live: boolean;
  /**
   * How many products the shop says it has.
   *
   * Kept so a short read is visible instead of silent. The fetch used
   * to stop at six pages, so the day this shop passed six hundred
   * products in stock it would have dropped the rest without a word.
   * Comparing what we hold against what the shop says it has is how
   * that gets noticed.
   */
  reportedTotal: number;
  /** False when a page of the catalogue failed to load. */
  complete: boolean;
  /**
   * Where these products came from. Silent degradation is what made the
   * demo list hard to catch — it looked like a shop, just not this one —
   * so every path says which it is and the panel shows it.
   */
  source: "live" | "snapshot" | "demo";
}

async function build(): Promise<Catalogue> {
  // During `next build` every prerendered page would otherwise open its own
  // pass over the live shop — in parallel workers that do not share a cache.
  // That is slow enough to blow Next's per-page budget and hammers Wordfence
  // for nothing, since the result is replaced on the first real request.
  if (process.env.NEXT_PHASE === "phase-production-build") {
    // ...but it must still be real stock. Handing back the bundled demo
    // list here is what put a hundred products that do not exist on the
    // live site: the collection pages are prerendered, so they were
    // built from the demo list and served that way until their first
    // revalidation, while the product pages resolved live and answered
    // the resulting taps with 404. The snapshot is this shop's own
    // catalogue and sits in blob storage, so reading it costs
    // WooCommerce nothing, which is the whole point of this guard.
    return lastGoodOr(fallbackProducts);
  }


  const live = await listAllProducts().catch(() => null);

  if (!live || live.products.length === 0) {
    return lastGoodOr(fallbackProducts);
  }

  /**
   * An incomplete read is refused rather than cached.
   *
   * Pages hold a hundred products, so one failed page is a hundred
   * missing coats — and cached, that short list is served to every
   * customer for the next quarter of an hour with nothing on screen to
   * say so. Someone searches for a coat that exists and is told the
   * shop does not have it. This happened: 359 of 459.
   *
   * The first version allowed anything above 60%, which is exactly
   * wrong, because losing one whole page lands at 78%. The real line is
   * much tighter: a page moving under us mid-pass costs a product or
   * two, never a hundred. So anything below 95%, or any pass that knows
   * a page failed, is thrown away.
   *
   * Throwing keeps it out of the cache. The next request reads again,
   * and since each page is now tried twice it almost always comes back
   * whole — so a customer sees the "cannot be reached" notice for one
   * request rather than a wrong catalogue for fifteen minutes.
   */
  const short =
    live.reportedTotal > 0 && live.products.length < live.reportedTotal * 0.95;
  if (!live.complete || short) {
    // Half a catalogue is worse than yesterday's whole one.
    return lastGoodOr(fallbackProducts);
  }

  const shaped = live.products.map(toProduct);
  // Keep it, so the next failure costs nobody a product.
  await saveSnapshot(shaped);

  return {
    products: shaped,
    live: true,
    reportedTotal: live.reportedTotal,
    complete: live.complete,
    source: "live",
  };
}

/**
 * The last catalogue that came back whole, or the bundled one.
 *
 * A saved catalogue is real stock, so the shop is still presented as
 * open: the cart checks every line against the live shop before anyone
 * pays, and that is where a sold-out size is caught. Only when there is
 * nothing saved at all does the site admit it cannot reach the shop.
 */
async function lastGoodOr(bundled: Product[]): Promise<Catalogue> {
  const snapshot = await snapshotCached();
  if (snapshot) {
    return {
      products: snapshot.products,
      live: true,
      reportedTotal: snapshot.products.length,
      complete: false,
      source: "snapshot",
    };
  }
  return {
    products: bundled,
    live: false,
    reportedTotal: 0,
    complete: false,
    source: "demo",
  };
}

/**
 * Cached for the same window as the Woo client itself. `products` is the
 * raw live list; the overrides are applied per request because the admin
 * panel busts its own cache, not this one.
 */
/**
 * The deployment id is part of the key on purpose. Next's data cache
 * outlives a deployment, so without it a change to *how* the catalogue is
 * fetched — the sort order, say — stayed invisible until the old entry
 * expired. Each deploy now starts from a clean namespace.
 */
/**
 * The snapshot, read through the cache.
 *
 * `readSnapshot` fetches the blob with `no-store`, which is right inside
 * `build` — that whole function is cached already — but fatal anywhere a
 * page is rendered statically: Next sees an uncacheable fetch during a
 * static render and throws "Page changed from static to dynamic at
 * runtime", which reaches the customer as a 500. Product pages are
 * static with a fifteen-minute window, so the single-product path below
 * has to go through this.
 */
const snapshotCached = unstable_cache(
  readSnapshot,
  ["catalogue-snapshot", process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
  { tags: ["catalogue"], revalidate: 300 }
);

const buildCached = unstable_cache(
  build,
  ["catalogue", process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
  {
    tags: ["catalogue"],
    revalidate: Number(process.env.WOO_REVALIDATE ?? 900),
  }
);


/** Live products with the admin panel's hiding, badges and order applied. */
export async function getCatalogue(): Promise<Catalogue> {
  const [{ products, live, reportedTotal, complete, source }, content] = await Promise.all([
    // A refused read must not take the page down with it: the shop says
    // plainly that it cannot be reached, which is the truth, and the
    // next request tries again.
    // A refused read must not take the page down with it, and must not
    // invent a catalogue either: this used to hand back the demo list,
    // skipping the snapshot that `build` itself would have used.
    buildCached().catch(() => lastGoodOr(fallbackProducts)),
    getContent(),
  ]);

  const overrides = content.productOverrides ?? {};
  const visible = products
    .filter((p) => !overrides[p.slug]?.hidden)
    .map((p) => {
      const o = overrides[p.slug];
      return o?.badge ? { ...p, badge: o.badge } : p;
    });

  const order = content.productOrder ?? [];
  if (order.length === 0)
    return { products: visible, live, reportedTotal, complete, source };

  // Anything the panel has not placed keeps its shop order, after the rest.
  const rank = new Map(order.map((slug, i) => [slug, i]));
  const sorted = [...visible].sort((a, b) => {
    const ar = rank.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const br = rank.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return ar - br;
  });

  return { products: sorted, live, reportedTotal, complete, source };
}

/**
 * One product with its real, buyable sizes. The listing pass only knows
 * which variations exist; this fetches each one so the size picker can
 * grey out what is gone and the hand-off can name the right variation.
 */
export async function getCatalogueProduct(
  slug: string
): Promise<{ product: Product | null; woo: WooProduct | null }> {
  const woo = await getWooProduct(slug).catch(() => null);
  if (woo) {
    const content = await getContent();
    const o = content.productOverrides?.[slug];
    if (o?.hidden) return { product: null, woo: null };
    const mapped = toProduct(woo);
    return {
      product: o?.badge ? { ...mapped, badge: o.badge } : mapped,
      woo,
    };
  }

  /**
   * The shop could not answer for this one product. That does not mean
   * the product is gone: the grid it was clicked from came out of the
   * catalogue, which is cached and falls back to the last good snapshot,
   * while this is a fresh single request that the shop can refuse on its
   * own. Looking only in the bundled demo list turned that refusal into
   * a 404 on a product the customer was looking straight at.
   *
   * So ask the catalogue the page itself was built from. Without the
   * live record there are no variations, and ProductDetail already
   * renders that case — it is the same path the demo list used.
   */
  const { products } = await getCatalogue();
  const known = products.find((p) => p.slug === slug);
  if (known) {
    const content = await getContent();
    const o = content.productOverrides?.[slug];
    if (o?.hidden) return { product: null, woo: null };
    return { product: o?.badge ? { ...known, badge: o.badge } : known, woo: null };
  }

  /**
   * Last, the snapshot — and this is the case that was actually biting.
   *
   * A collection page is cached for fifteen minutes. If it was rendered
   * at a moment the shop could not be read in full, it was built from
   * the snapshot, so its cards link to the products in the snapshot. The
   * product page then resolves fresh, gets the live catalogue, and does
   * not find a slug the shop has since renamed or dropped: twenty-four
   * products on this site answered a tap with "page could not be found".
   *
   * Listing and page have to agree, so this looks in the same place the
   * listing did. A product that really is gone cannot be bought either
   * way — checkout settles every basket against the live shop — but the
   * customer gets the product he clicked rather than a dead end.
   */
  const snapshot = await snapshotCached();
  const archived = snapshot?.products.find((p) => p.slug === slug);
  if (archived) {
    const content = await getContent();
    if (content.productOverrides?.[slug]?.hidden) return { product: null, woo: null };
    return { product: archived, woo: null };
  }

  const fallback = fallbackProducts.find((p) => p.slug === slug) ?? null;
  return { product: fallback, woo: null };
}
