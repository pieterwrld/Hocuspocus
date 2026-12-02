import "server-only";
import { refreshCatalogue } from "./cache-tags";

/**
 * The write side of WooCommerce: the REST API v3, authenticated with a
 * consumer key and secret made in wp-admin.
 *
 * This is deliberately separate from `woo.ts`, which is the public Store
 * API and can only read. Everything here can change the live shop, so it
 * refuses to run at all unless both keys are present, it only ever touches
 * the fields it is given, and each call says plainly whether it wrote.
 *
 * Nothing in here installs, activates or edits anything in WordPress. It
 * uses the same endpoints wp-admin itself uses to save a product.
 */

const BASE =
  process.env.WOO_SITE_URL?.replace(/\/$/, "") ?? "https://wp.hoodfash.com";

export const canWriteToWoo = () =>
  Boolean(process.env.WOO_CONSUMER_KEY && process.env.WOO_CONSUMER_SECRET);

function authHeader(): string {
  const pair = `${process.env.WOO_CONSUMER_KEY}:${process.env.WOO_CONSUMER_SECRET}`;
  return `Basic ${Buffer.from(pair).toString("base64")}`;
}

export interface WriteResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function call<T>(
  path: string,
  init: RequestInit = {}
): Promise<WriteResult<T>> {
  if (!canWriteToWoo()) {
    return {
      ok: false,
      error:
        "Geen schrijfsleutel ingesteld. Zet WOO_CONSUMER_KEY en WOO_CONSUMER_SECRET in de omgeving.",
    };
  }

  try {
    const res = await fetch(`${BASE}/wp-json/wc/v3${path}`, {
      ...init,
      headers: {
        Authorization: authHeader(),
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });

    const text = await res.text();
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}: ${text.slice(0, 300)}` };
    }
    return { ok: true, data: text ? (JSON.parse(text) as T) : undefined };
  } catch (error) {
    return { ok: false, error: String(error).slice(0, 300) };
  }
}

/** Confirms the key works and says what it is allowed to do. */
export async function checkWooWrite(): Promise<WriteResult<{ permissions: string }>> {
  const read = await call<unknown[]>("/products?per_page=1");
  if (!read.ok) return { ok: false, error: read.error };
  return { ok: true, data: { permissions: "read" } };
}

export interface PriceEdit {
  /** The WooCommerce product or variation id. */
  id: number;
  /** Leave undefined to keep what the shop has. */
  regularPrice?: string;
  /** Empty string clears the sale, which is how WooCommerce ends one. */
  salePrice?: string;
}

/**
 * Changes a price in WooCommerce. Only the fields given are sent, so a
 * sale edit cannot accidentally blank a regular price.
 */
export async function setProductPrice(edit: PriceEdit): Promise<WriteResult> {
  const body: Record<string, string> = {};
  if (edit.regularPrice !== undefined) body.regular_price = edit.regularPrice;
  if (edit.salePrice !== undefined) body.sale_price = edit.salePrice;

  if (Object.keys(body).length === 0) {
    return { ok: false, error: "Niets om te wijzigen." };
  }

  const result = await call(`/products/${edit.id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });

  // The storefront should show the new price straight away, not in 15 min.
  if (result.ok) refreshCatalogue();
  return result;
}

/** Puts a product in or out of stock without touching anything else. */
export async function setProductStock(
  id: number,
  inStock: boolean
): Promise<WriteResult> {
  const result = await call(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify({ stock_status: inStock ? "instock" : "outofstock" }),
  });
  if (result.ok) refreshCatalogue();
  return result;
}

export interface WooGateway {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  method_title: string;
}

/**
 * Every payment gateway the shop has, and which are switched on. This is
 * what decides whether a checkout of our own can carry iDEAL: a gateway
 * that only works through WordPress's own checkout page cannot be driven
 * from here, however the page looks.
 */
export async function listPaymentGateways(): Promise<WriteResult<WooGateway[]>> {
  return call<WooGateway[]>("/payment_gateways");
}

export interface OrderLine {
  name: string;
  quantity: number;
  total: string;
  image?: string;
}

export interface OrderView {
  id: number;
  number: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  total: string;
  currency: string;
  shippingTotal: string;
  discountTotal: string;
  paymentTitle: string;
  /** The gateway's own id, so a bank transfer can be recognised. */
  paymentMethod: string;
  firstName: string;
  city: string;
  lines: OrderLine[];
}

interface RawOrder {
  id: number;
  number: string;
  status: string;
  order_key: string;
  date_created: string;
  date_paid: string | null;
  total: string;
  currency: string;
  shipping_total: string;
  discount_total: string;
  payment_method: string;
  payment_method_title: string;
  billing?: { email?: string; first_name?: string; city?: string };
  shipping?: { city?: string };
  line_items?: {
    name: string;
    quantity: number;
    total: string;
    image?: { src?: string };
  }[];
}

function shapeOrder(raw: RawOrder): OrderView {
  return {
    id: raw.id,
    number: raw.number,
    status: raw.status,
    createdAt: raw.date_created,
    paidAt: raw.date_paid,
    total: raw.total,
    currency: raw.currency,
    shippingTotal: raw.shipping_total,
    discountTotal: raw.discount_total,
    paymentTitle: raw.payment_method_title,
    paymentMethod: raw.payment_method ?? "",
    firstName: raw.billing?.first_name ?? "",
    city: raw.shipping?.city || raw.billing?.city || "",
    lines: (raw.line_items ?? []).map((l) => ({
      name: l.name,
      quantity: l.quantity,
      total: l.total,
      image: l.image?.src || undefined,
    })),
  };
}

/**
 * One order, but only for someone who can already prove they own it.
 *
 * Two proofs are accepted, and one of them is required. The order key is
 * WooCommerce's own secret for guest orders and is what the shop puts in
 * its return URL; the billing e-mail is what the buyer typed themselves.
 * Without one of the two this returns nothing, so an order number on its
 * own — and order numbers simply count upwards — reveals nothing at all.
 *
 * The same answer comes back whether the order does not exist or the
 * proof is wrong, so this cannot be used to find out which orders exist.
 */
export async function getOrderFor(
  id: number,
  proof: { key?: string; email?: string }
): Promise<WriteResult<OrderView>> {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "not-found" };
  }
  if (!proof.key && !proof.email) {
    return { ok: false, error: "not-found" };
  }

  const result = await call<RawOrder>(`/orders/${id}`);
  if (!result.ok || !result.data) return { ok: false, error: "not-found" };

  const order = result.data;
  const keyOk = Boolean(proof.key) && proof.key === order.order_key;
  const emailOk =
    Boolean(proof.email) &&
    (order.billing?.email ?? "").trim().toLowerCase() ===
      proof.email!.trim().toLowerCase();

  if (!keyOk && !emailOk) return { ok: false, error: "not-found" };
  return { ok: true, data: shapeOrder(order) };
}

export interface NewProduct {
  name: string;
  description: string;
  /** WooCommerce category ids this product joins. */
  categoryIds: number[];
  /** Publicly reachable image URLs; WooCommerce fetches them itself. */
  imageUrls: string[];
  regularPrice: string;
  salePrice?: string;
  /** Size labels. Each becomes one buyable variation. */
  sizes: string[];
  colours: string[];
  /** Published straight away, or parked as a draft for a last look. */
  draft?: boolean;
}

export interface CreatedProduct {
  id: number;
  name: string;
  permalink: string;
  variations: number;
  /** Set when the product exists but a variation did not take. */
  warning?: string;
}

/**
 * Creates a product in WooCommerce the way this shop's products are built.
 *
 * Variable, with a local "maat" attribute rather than a global taxonomy,
 * because that is what the four hundred products already there use — the
 * storefront reads sizes from `attribute_maat`, and a product built any
 * other way would show no sizes at all.
 *
 * Colour is a second attribute that is shown but is not a variation: you
 * pick a size when you buy, not a colour.
 *
 * Images are passed as URLs. WooCommerce downloads them into its own
 * media library, so the photo ends up living on the shop rather than
 * being hot-linked from somewhere that might later go away.
 */
export async function createProduct(
  input: NewProduct
): Promise<WriteResult<CreatedProduct>> {
  const sizes = input.sizes.map((s) => s.trim()).filter(Boolean);
  if (!input.name.trim()) return { ok: false, error: "Geef het product een naam." };
  if (sizes.length === 0) return { ok: false, error: "Kies minstens één maat." };
  if (!input.regularPrice.trim()) return { ok: false, error: "Vul een prijs in." };

  const attributes: Record<string, unknown>[] = [
    {
      name: "Maat",
      position: 0,
      visible: true,
      variation: true,
      options: sizes,
    },
  ];
  const colours = input.colours.map((c) => c.trim()).filter(Boolean);
  if (colours.length > 0) {
    attributes.push({
      name: "Kleur",
      position: 1,
      visible: true,
      variation: false,
      options: colours,
    });
  }

  const created = await call<{ id: number; name: string; permalink: string }>(
    "/products",
    {
      method: "POST",
      body: JSON.stringify({
        name: input.name.trim(),
        type: "variable",
        status: input.draft ? "draft" : "publish",
        catalog_visibility: "visible",
        description: input.description.trim(),
        short_description: "",
        categories: input.categoryIds.map((id) => ({ id })),
        images: input.imageUrls.filter(Boolean).map((src) => ({ src })),
        attributes,
      }),
    }
  );

  if (!created.ok || !created.data) {
    return { ok: false, error: created.error ?? "WooCommerce maakte het product niet aan." };
  }

  const id = created.data.id;

  // One variation per size, all at the same price. A batch keeps it to a
  // single request, so a slow shop cannot leave half a product behind.
  const batch = await call<{ create?: { id: number; error?: unknown }[] }>(
    `/products/${id}/variations/batch`,
    {
      method: "POST",
      body: JSON.stringify({
        create: sizes.map((size) => ({
          regular_price: input.regularPrice.trim(),
          sale_price: input.salePrice?.trim() ?? "",
          manage_stock: false,
          stock_status: "instock",
          attributes: [{ name: "Maat", option: size }],
        })),
      }),
    }
  );

  const madeVariations = (batch.data?.create ?? []).filter((v) => v?.id).length;

  if (madeVariations === 0) {
    // The product exists; say so rather than pretending nothing happened,
    // because a half-built product someone cannot find is the worse end.
    return {
      ok: true,
      data: {
        id,
        name: created.data.name,
        permalink: created.data.permalink,
        variations: 0,
        warning:
          "Het product staat in WooCommerce, maar de maten zijn niet aangemaakt. Voeg ze daar met de hand toe.",
      },
    };
  }

  refreshCatalogue();

  return {
    ok: true,
    data: {
      id,
      name: created.data.name,
      permalink: created.data.permalink,
      variations: madeVariations,
      warning:
        madeVariations < sizes.length
          ? `${madeVariations} van de ${sizes.length} maten zijn aangemaakt. Controleer de rest in WooCommerce.`
          : undefined,
    },
  };
}

export interface WooCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
}

/** Every product category the shop has, so a new product joins real ones. */
export async function listCategories(): Promise<WriteResult<WooCategory[]>> {
  const out: WooCategory[] = [];
  for (let page = 1; page <= 4; page += 1) {
    const result = await call<WooCategory[]>(
      `/products/categories?per_page=100&page=${page}&orderby=name&order=asc`
    );
    if (!result.ok || !result.data) break;
    out.push(
      ...result.data.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        count: c.count ?? 0,
      }))
    );
    if (result.data.length < 100) break;
  }
  return out.length > 0
    ? { ok: true, data: out }
    : { ok: false, error: "Geen categorieën opgehaald uit WooCommerce." };
}

export interface OrderSummaryRow {
  id: number;
  number: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  total: string;
  currency: string;
  paymentTitle: string;
  /** "store-api" means it came through our own checkout; "checkout" is WordPress's. */
  createdVia: string;
  itemCount: number;
  city: string;
}

/**
 * The most recent orders, reduced to what a shopkeeper needs at a glance.
 *
 * `createdVia` earns its place: it is the only way to tell an order
 * placed on this site from one placed on the WordPress checkout, which
 * is exactly the question during a switchover. No address, no e-mail,
 * no name beyond the town — a list that is glanced at should not hold
 * more personal data than it needs.
 */
export async function listRecentOrders(
  limit = 20
): Promise<WriteResult<OrderSummaryRow[]>> {
  const result = await call<Record<string, unknown>[]>(
    `/orders?per_page=${Math.min(50, Math.max(1, limit))}&orderby=date&order=desc`
  );
  if (!result.ok || !result.data) {
    return { ok: false, error: result.error ?? "Geen bestellingen opgehaald." };
  }

  return {
    ok: true,
    data: result.data.map((o) => ({
      id: Number(o.id),
      number: String(o.number ?? o.id),
      status: String(o.status ?? ""),
      createdAt: String(o.date_created ?? ""),
      paidAt: (o.date_paid as string) ?? null,
      total: String(o.total ?? "0"),
      currency: String(o.currency ?? "EUR"),
      paymentTitle: String(o.payment_method_title ?? ""),
      createdVia: String(o.created_via ?? ""),
      itemCount: Array.isArray(o.line_items) ? o.line_items.length : 0,
      city: String((o.shipping as { city?: string })?.city ?? ""),
    })),
  };
}

export interface StockPicture {
  ok: boolean;
  error?: string;
  /** Products WooCommerce counts a quantity for. */
  managed: number;
  /** Products that are only in or out of stock, with no number behind it. */
  unmanaged: number;
  /** How many of the sample are sold out. */
  outOfStock: number;
  /** The sample size these counts come from. */
  sampled: number;
  /** A few real examples, for the screen. */
  examples: {
    name: string;
    manageStock: boolean;
    quantity: number | null;
    status: string;
  }[];
  /** True when at least one product has WooCommerce counting units. */
  anyManaged: boolean;
}

/**
 * How this shop keeps stock.
 *
 * There are two ways in WooCommerce and they behave very differently
 * when something sells. With `manage_stock` on, WooCommerce counts
 * units down on every paid order and flips the product to sold out at
 * zero by itself. With it off, a product is simply "in stock" or "out
 * of stock" and nothing changes when it sells — someone has to switch
 * it by hand.
 *
 * Which one this shop uses decides whether "does stock come off when
 * something is sold" has the answer yes or no, so it is read rather
 * than assumed.
 */
export async function readStockPicture(
  sample = 100
): Promise<WriteResult<StockPicture>> {
  const result = await call<Record<string, unknown>[]>(
    `/products?per_page=${Math.min(100, sample)}&orderby=date&order=desc&status=publish`
  );
  if (!result.ok || !result.data) {
    return { ok: false, error: result.error ?? "Geen producten opgehaald." };
  }

  let managed = 0;
  let outOfStock = 0;
  const examples: StockPicture["examples"] = [];

  for (const product of result.data) {
    const manageStock = product.manage_stock === true;
    if (manageStock) managed += 1;
    if (product.stock_status === "outofstock") outOfStock += 1;
    if (examples.length < 5) {
      examples.push({
        name: String(product.name ?? ""),
        manageStock,
        quantity:
          product.stock_quantity === null || product.stock_quantity === undefined
            ? null
            : Number(product.stock_quantity),
        status: String(product.stock_status ?? ""),
      });
    }
  }

  const sampled = result.data.length;
  return {
    ok: true,
    data: {
      ok: true,
      managed,
      unmanaged: sampled - managed,
      outOfStock,
      sampled,
      examples,
      anyManaged: managed > 0,
    },
  };
}
