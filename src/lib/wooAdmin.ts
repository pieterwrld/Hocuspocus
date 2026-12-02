import "server-only";
import { CLIENT_UA } from "./client-ua";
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
        "User-Agent": CLIENT_UA,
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

/* ------------------------------------------------------------------ *
 * Editing a product that already exists
 *
 * The panel could only set a price and flip a product in or out of
 * stock. Everything else — a name, a description, a category, and above
 * all which sizes are actually left — still meant opening WordPress.
 *
 * These read and write through the same REST API wp-admin itself uses,
 * so a save here is the save WooCommerce would have made. Nothing is
 * queued and nothing is mirrored: the shop is the single copy, and this
 * is a second pair of hands on it.
 * ------------------------------------------------------------------ */

/** One size of a variable product, as the editor shows it. */
export interface EditableVariation {
  id: number;
  size: string;
  regularPrice: string;
  salePrice: string;
  inStock: boolean;
  /** True when WooCommerce counts units rather than a yes/no. */
  manageStock: boolean;
  quantity: number | null;
}

export interface EditableProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  /** "simple" or "variable". */
  type: string;
  /** "publish", "draft", "private". */
  status: string;
  sku: string;
  description: string;
  shortDescription: string;
  regularPrice: string;
  salePrice: string;
  inStock: boolean;
  manageStock: boolean;
  quantity: number | null;
  categoryIds: number[];
  images: { id: number; src: string }[];
  /** The attribute that drives the sizes, with every option it allows. */
  sizeAttribute: { id: number; name: string; options: string[] } | null;
  variations: EditableVariation[];
}

interface RawVariation {
  id: number;
  regular_price?: string;
  sale_price?: string;
  stock_status?: string;
  manage_stock?: boolean;
  stock_quantity?: number | null;
  attributes?: { id?: number; name?: string; option?: string }[];
}

interface RawEditable {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  status: string;
  sku?: string;
  description?: string;
  short_description?: string;
  regular_price?: string;
  sale_price?: string;
  stock_status?: string;
  manage_stock?: boolean;
  stock_quantity?: number | null;
  categories?: { id: number }[];
  images?: { id: number; src: string }[];
  attributes?: {
    id: number;
    name: string;
    variation?: boolean;
    options?: string[];
  }[];
}

/** A row in the panel's own product search. */
export interface ShopSearchRow {
  id: number;
  name: string;
  sku: string;
  status: string;
  type: string;
  inStock: boolean;
  price: string;
  image: string;
}

/**
 * Searches the live shop, not the cached catalogue.
 *
 * The catalogue only holds what customers may see — in stock and
 * published. Someone editing needs the opposite: the sold-out product
 * they are about to restock, and the draft they never finished. So this
 * asks WooCommerce directly, with `status=any`.
 */
export async function searchShop(
  query: string,
  page = 1,
  perPage = 20
): Promise<WriteResult<ShopSearchRow[]>> {
  const params = new URLSearchParams({
    per_page: String(Math.min(perPage, 100)),
    page: String(Math.max(1, page)),
    status: "any",
    orderby: "date",
    order: "desc",
    _fields: "id,name,sku,status,type,stock_status,price,images",
  });
  if (query.trim()) params.set("search", query.trim());

  const res = await call<
    {
      id: number;
      name: string;
      sku?: string;
      status: string;
      type: string;
      stock_status?: string;
      price?: string;
      images?: { src: string }[];
    }[]
  >(`/products?${params}`);

  if (!res.ok || !res.data) return { ok: false, error: res.error };

  return {
    ok: true,
    data: res.data.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku ?? "",
      status: p.status,
      type: p.type,
      inStock: p.stock_status === "instock",
      price: p.price ?? "",
      image: p.images?.[0]?.src ?? "",
    })),
  };
}

/** Everything the editor needs for one product, sizes included. */
export async function getEditableProduct(
  id: number
): Promise<WriteResult<EditableProduct>> {
  const res = await call<RawEditable>(`/products/${id}`);
  if (!res.ok || !res.data) return { ok: false, error: res.error };
  const raw = res.data;

  const attr =
    raw.attributes?.find((a) => a.variation) ?? raw.attributes?.[0] ?? null;

  let variations: EditableVariation[] = [];
  if (raw.type === "variable") {
    const vres = await call<RawVariation[]>(
      `/products/${id}/variations?per_page=100&_fields=id,regular_price,sale_price,stock_status,manage_stock,stock_quantity,attributes`
    );
    if (vres.ok && vres.data) {
      variations = vres.data.map((v) => ({
        id: v.id,
        size: v.attributes?.[0]?.option ?? "",
        regularPrice: v.regular_price ?? "",
        salePrice: v.sale_price ?? "",
        inStock: v.stock_status === "instock",
        manageStock: Boolean(v.manage_stock),
        quantity: v.stock_quantity ?? null,
      }));
    }
  }

  return {
    ok: true,
    data: {
      id: raw.id,
      name: raw.name,
      slug: raw.slug,
      permalink: raw.permalink,
      type: raw.type,
      status: raw.status,
      sku: raw.sku ?? "",
      description: raw.description ?? "",
      shortDescription: raw.short_description ?? "",
      regularPrice: raw.regular_price ?? "",
      salePrice: raw.sale_price ?? "",
      inStock: raw.stock_status === "instock",
      manageStock: Boolean(raw.manage_stock),
      quantity: raw.stock_quantity ?? null,
      categoryIds: (raw.categories ?? []).map((c) => c.id),
      images: raw.images ?? [],
      sizeAttribute: attr
        ? { id: attr.id, name: attr.name, options: attr.options ?? [] }
        : null,
      variations,
    },
  };
}

export interface ProductPatch {
  name?: string;
  description?: string;
  shortDescription?: string;
  regularPrice?: string;
  salePrice?: string;
  inStock?: boolean;
  categoryIds?: number[];
  status?: "publish" | "draft";
}

/** Writes the given fields and nothing else. */
export async function saveProductFields(
  id: number,
  patch: ProductPatch
): Promise<WriteResult> {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.name = patch.name;
  if (patch.description !== undefined) body.description = patch.description;
  if (patch.shortDescription !== undefined)
    body.short_description = patch.shortDescription;
  if (patch.regularPrice !== undefined) body.regular_price = patch.regularPrice;
  if (patch.salePrice !== undefined) body.sale_price = patch.salePrice;
  if (patch.inStock !== undefined)
    body.stock_status = patch.inStock ? "instock" : "outofstock";
  if (patch.status !== undefined) body.status = patch.status;
  if (patch.categoryIds !== undefined)
    body.categories = patch.categoryIds.map((cid) => ({ id: cid }));

  if (Object.keys(body).length === 0) return { ok: true };

  const res = await call(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  if (res.ok) refreshCatalogue();
  return res;
}

export interface VariationPatch {
  regularPrice?: string;
  salePrice?: string;
  inStock?: boolean;
  quantity?: number | null;
}

/**
 * One size, written on its own.
 *
 * This is the edit a shop makes most: a size sells out, and the archive
 * must stop offering it within the minute. Setting a quantity switches
 * WooCommerce to counting units, so the next paid order takes it down by
 * itself instead of waiting for someone to notice.
 */
export async function saveVariation(
  productId: number,
  variationId: number,
  patch: VariationPatch
): Promise<WriteResult> {
  const body: Record<string, unknown> = {};
  if (patch.regularPrice !== undefined) body.regular_price = patch.regularPrice;
  if (patch.salePrice !== undefined) body.sale_price = patch.salePrice;
  if (patch.inStock !== undefined)
    body.stock_status = patch.inStock ? "instock" : "outofstock";
  if (patch.quantity !== undefined) {
    if (patch.quantity === null) {
      body.manage_stock = false;
    } else {
      body.manage_stock = true;
      body.stock_quantity = patch.quantity;
      body.stock_status = patch.quantity > 0 ? "instock" : "outofstock";
    }
  }

  if (Object.keys(body).length === 0) return { ok: true };

  const res = await call(`/products/${productId}/variations/${variationId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  if (res.ok) refreshCatalogue();
  return res;
}

/**
 * Adds a size that does not exist yet.
 *
 * A size has to be allowed by the parent's attribute before a variation
 * can use it, so the option is added there first when it is missing.
 * Skipping that step is how you get a variation WooCommerce accepts and
 * then refuses to sell.
 */
export async function addVariation(
  productId: number,
  size: string
): Promise<WriteResult<{ id: number }>> {
  const clean = size.trim();
  if (!clean) return { ok: false, error: "Geen maat opgegeven." };

  const current = await getEditableProduct(productId);
  if (!current.ok || !current.data) return { ok: false, error: current.error };
  const product = current.data;

  if (product.type !== "variable") {
    return {
      ok: false,
      error: "Dit is een enkelvoudig product; maten horen bij een variabel product.",
    };
  }
  const attr = product.sizeAttribute;
  if (!attr) {
    return { ok: false, error: "Dit product heeft geen maat-eigenschap." };
  }
  if (product.variations.some((v) => v.size === clean)) {
    return { ok: false, error: `Maat ${clean} bestaat al.` };
  }

  if (!attr.options.includes(clean)) {
    const widen = await call(`/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify({
        attributes: [
          {
            id: attr.id,
            name: attr.name,
            variation: true,
            visible: true,
            options: [...attr.options, clean],
          },
        ],
      }),
    });
    if (!widen.ok) return { ok: false, error: widen.error };
  }

  const made = await call<{ id: number }>(`/products/${productId}/variations`, {
    method: "POST",
    body: JSON.stringify({
      regular_price: product.regularPrice || undefined,
      sale_price: product.salePrice || undefined,
      stock_status: "instock",
      attributes: [{ id: attr.id, name: attr.name, option: clean }],
    }),
  });
  if (made.ok) refreshCatalogue();
  return made;
}

/**
 * Copies a product, as a draft.
 *
 * Most new products here are the next colour of one that already sells.
 * Starting from the one that works keeps its categories, its sizes and
 * its description, and a draft means a half-finished copy never shows up
 * in the shop while someone is still working on it.
 */
export async function duplicateProduct(
  id: number
): Promise<WriteResult<{ id: number; name: string }>> {
  const copy = await call<{ id: number; name: string }>(
    `/products/${id}/duplicate`,
    { method: "POST" }
  );
  if (!copy.ok || !copy.data) return { ok: false, error: copy.error };

  // WooCommerce copies as a draft already, but says so only sometimes.
  await call(`/products/${copy.data.id}`, {
    method: "PUT",
    body: JSON.stringify({ status: "draft" }),
  });
  refreshCatalogue();
  return copy;
}

/* ------------------------------------------------------------------ *
 * Photos
 * ------------------------------------------------------------------ */

/**
 * Replaces a product's gallery with exactly this list, in this order.
 *
 * WooCommerce treats `images` as the whole gallery rather than a patch,
 * so removing one means sending the rest without it, and reordering
 * means sending them in the new order. The first entry is the main
 * photo — the one the archive and the share card use.
 *
 * An entry with an `id` is a photo WordPress already holds. An entry
 * with a `src` is a URL WooCommerce fetches and copies into its own
 * media library, which is how an upload from here becomes a real
 * WordPress attachment instead of a link to somewhere else.
 */
export async function saveProductImages(
  id: number,
  images: { id?: number; src?: string }[]
): Promise<WriteResult<{ id: number; src: string }[]>> {
  const payload = images
    .map((i) => (i.id ? { id: i.id } : i.src ? { src: i.src } : null))
    .filter((i): i is { id: number } | { src: string } => i !== null);

  const res = await call<{ images?: { id: number; src: string }[] }>(
    `/products/${id}`,
    { method: "PUT", body: JSON.stringify({ images: payload }) }
  );
  if (!res.ok) return { ok: false, error: res.error };
  refreshCatalogue();
  return { ok: true, data: res.data?.images ?? [] };
}

/* ------------------------------------------------------------------ *
 * Orders
 * ------------------------------------------------------------------ */

export interface OrderItem {
  name: string;
  quantity: number;
  total: string;
  /** The chosen size, when the line is a variation. */
  variant: string;
}

export interface OrderRow {
  id: number;
  number: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  total: string;
  shippingTotal: string;
  discountTotal: string;
  currency: string;
  paymentTitle: string;
  /** The gateway's own id, e.g. "bacs" or "nxt7_tikkie". */
  paymentMethod: string;
  /** What the gateway called the payment, when it gave one. */
  transactionId: string;
  /** "store-api" for an order placed through hoodfash.com. */
  createdVia: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  note: string;
  items: OrderItem[];
}

export interface OrderPage {
  orders: OrderRow[];
  /** What the shop says it has for this filter, across all pages. */
  total: number;
  pages: number;
}

/** The statuses WooCommerce uses, in the words this shop reads them in. */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Wacht op betaling",
  processing: "Betaald",
  "on-hold": "In wacht",
  completed: "Afgerond",
  cancelled: "Geannuleerd",
  refunded: "Terugbetaald",
  failed: "Mislukt",
  trash: "Prullenbak",
};

interface RawOrderRow {
  id: number;
  number?: string;
  status?: string;
  date_created?: string;
  date_paid?: string | null;
  total?: string;
  shipping_total?: string;
  discount_total?: string;
  currency?: string;
  payment_method?: string;
  payment_method_title?: string;
  transaction_id?: string;
  created_via?: string;
  customer_note?: string;
  billing?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  };
  shipping?: {
    first_name?: string;
    last_name?: string;
    address_1?: string;
    address_2?: string;
    city?: string;
    postcode?: string;
    country?: string;
  };
  line_items?: {
    name?: string;
    quantity?: number;
    total?: string;
    meta_data?: { display_key?: string; display_value?: string }[];
  }[];
}

function shapeOrderRow(o: RawOrderRow): OrderRow {
  const ship = o.shipping ?? {};
  const bill = o.billing ?? {};
  const name =
    [ship.first_name, ship.last_name].filter(Boolean).join(" ").trim() ||
    [bill.first_name, bill.last_name].filter(Boolean).join(" ").trim();

  return {
    id: o.id,
    number: String(o.number ?? o.id),
    status: String(o.status ?? ""),
    createdAt: String(o.date_created ?? ""),
    paidAt: o.date_paid ?? null,
    total: String(o.total ?? "0"),
    shippingTotal: String(o.shipping_total ?? "0"),
    discountTotal: String(o.discount_total ?? "0"),
    currency: String(o.currency ?? "EUR"),
    paymentTitle: String(o.payment_method_title ?? ""),
    paymentMethod: String(o.payment_method ?? ""),
    transactionId: String(o.transaction_id ?? ""),
    createdVia: String(o.created_via ?? ""),
    customer: name,
    email: String(bill.email ?? ""),
    phone: String(bill.phone ?? ""),
    address: [ship.address_1, ship.address_2].filter(Boolean).join(" ").trim(),
    city: String(ship.city ?? ""),
    postcode: String(ship.postcode ?? ""),
    country: String(ship.country ?? ""),
    note: String(o.customer_note ?? ""),
    items: (o.line_items ?? []).map((l) => ({
      name: String(l.name ?? ""),
      quantity: Number(l.quantity ?? 1),
      total: String(l.total ?? "0"),
      // WooCommerce keeps the chosen size in the line's meta.
      variant:
        l.meta_data
          ?.filter((m) => m.display_key && !m.display_key.startsWith("_"))
          .map((m) => `${m.display_key}: ${m.display_value}`)
          .join(", ") ?? "",
    })),
  };
}

/**
 * Orders from a date onwards, newest first.
 *
 * Asked straight from WooCommerce rather than kept here, so the panel
 * and wp-admin can never disagree about what came in. The shop's own
 * page headers say how many there are in total, which is what lets the
 * screen state a real count instead of "at least this many".
 */
export async function listOrdersSince(
  sinceIso: string,
  page = 1,
  perPage = 25,
  status = ""
): Promise<WriteResult<OrderPage>> {
  if (!canWriteToWoo()) {
    return { ok: false, error: "Geen schrijfsleutel ingesteld." };
  }

  /**
   * No `orderby` is sent on purpose.
   *
   * This shop's own .htaccess refuses any query carrying `orderby=` from
   * a client whose user agent is not a browser — a rule written to stop
   * a scraper walking the filter URLs. A request from here is exactly
   * that kind of client, and the answer is a bare 403 with no
   * explanation. WooCommerce already returns orders newest first, so
   * the parameter buys nothing and costs the whole screen.
   */
  const params = new URLSearchParams({
    after: sinceIso,
    per_page: String(Math.min(100, Math.max(1, perPage))),
    page: String(Math.max(1, page)),
    order: "desc",
  });
  if (status) params.set("status", status);

  try {
    const res = await fetch(`${BASE}/wp-json/wc/v3/orders?${params}`, {
      headers: {
        Authorization: authHeader(),
        "Content-Type": "application/json",
        "User-Agent": CLIENT_UA,
      },
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}: ${text.slice(0, 300)}` };
    }
    const raw = (text ? JSON.parse(text) : []) as RawOrderRow[];
    return {
      ok: true,
      data: {
        orders: raw.map(shapeOrderRow),
        total: Number(res.headers.get("x-wp-total") ?? raw.length),
        pages: Number(res.headers.get("x-wp-totalpages") ?? 1),
      },
    };
  } catch (error) {
    return { ok: false, error: String(error).slice(0, 300) };
  }
}

/**
 * Moves an order to another status.
 *
 * This is not cosmetic. Setting a bank transfer to "processing" is what
 * tells WooCommerce the money arrived, and that is the moment it counts
 * the stock down on every line. Doing it here rather than in wp-admin
 * is the whole point of the panel, so the storefront's cache is dropped
 * with it.
 */
export async function setOrderStatus(
  id: number,
  status: string
): Promise<WriteResult<{ status: string }>> {
  const allowed = Object.keys(ORDER_STATUS_LABELS);
  if (!allowed.includes(status)) {
    return { ok: false, error: `Onbekende status: ${status}` };
  }
  const res = await call<{ status: string }>(`/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
  // A paid order changes stock, so the shop's answer is now stale here.
  if (res.ok) refreshCatalogue();
  return res;
}

/** Totals for a date range, for the line at the top of the screen. */
export interface OrderTally {
  total: number;
  revenue: number;
  byStatus: { status: string; count: number; revenue: number }[];
}

/**
 * How many orders since a date, what they were worth, and what is
 * waiting for someone.
 *
 * This went wrong twice before it was right, and both times for the
 * same reason: asking the shop too much.
 *
 * The first version paged through every order and added them up here.
 * With 2,280 orders since the first of November that is twenty-three
 * requests, and a total that silently stops at whatever page limit it
 * was handed.
 *
 * The second asked the shop to count each status, eight requests at
 * once. The shop answered five and then returned 503 — the same host
 * that throttled this site into a day of downtime does not take eight
 * simultaneous queries over a 9,600-row order table.
 *
 * So it asks four things, one after another, and each one is cheap:
 * how many there are, what they were worth, and how many are waiting
 * for a payment or sitting on hold. Those last two are the only counts
 * that mean work; how many were completed in the past is a number
 * nobody acts on. If one of the four fails the rest still answer.
 */
export async function tallyOrdersSince(
  sinceIso: string
): Promise<WriteResult<OrderTally>> {
  if (!canWriteToWoo()) {
    return { ok: false, error: "Geen schrijfsleutel ingesteld." };
  }

  const total = await countOrders(sinceIso);
  if (total === null) {
    return { ok: false, error: "De winkel antwoordde niet op de telling." };
  }

  // WooCommerce's own figure, so the panel and its reports agree.
  const day = (iso: string) => iso.slice(0, 10);
  const sales = await call<{ total_sales?: string }[]>(
    `/reports/sales?date_min=${day(sinceIso)}&date_max=${day(
      new Date().toISOString()
    )}`
  );
  const revenue = Number(sales.data?.[0]?.total_sales ?? 0);

  const byStatus: OrderTally["byStatus"] = [];
  for (const status of ["pending", "on-hold"]) {
    const count = await countOrders(sinceIso, status);
    if (count) byStatus.push({ status, count, revenue: 0 });
  }

  return { ok: true, data: { total, revenue, byStatus } };
}

/**
 * How many orders match, without fetching any of them.
 *
 * One order is asked for and thrown away; the count comes from the
 * header WordPress puts on every paged collection. Null means the shop
 * did not answer, which is not the same as none and must not be shown
 * as a zero.
 */
async function countOrders(
  sinceIso: string,
  status = ""
): Promise<number | null> {
  const params = new URLSearchParams({
    after: sinceIso,
    per_page: "1",
    _fields: "id",
  });
  if (status) params.set("status", status);

  try {
    const res = await fetch(`${BASE}/wp-json/wc/v3/orders?${params}`, {
      headers: {
        Authorization: authHeader(),
        "Content-Type": "application/json",
        "User-Agent": CLIENT_UA,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    await res.text();
    return Number(res.headers.get("x-wp-total") ?? 0);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * The log on an order
 * ------------------------------------------------------------------ */

/**
 * The notes on an order — WooCommerce's own log.
 *
 * This is where the payment trail lives. Every gateway writes its steps
 * here: iDEAL approving, a transaction id, a status change, a refund. It
 * is the record wp-admin shows at the bottom of an order, and the only
 * honest answer to "what happened to this payment".
 *
 * `customer_note` tells the two kinds apart: a note written to the buyer
 * and mailed to them, versus a private one only the shop sees.
 */
export interface OrderNote {
  id: number;
  date: string;
  author: string;
  content: string;
  /** True when the buyer was emailed this note. */
  toCustomer: boolean;
  /** True when WooCommerce or a gateway wrote it, not a person. */
  bySystem: boolean;
}

export async function listOrderNotes(
  orderId: number
): Promise<WriteResult<OrderNote[]>> {
  const res = await call<
    {
      id: number;
      date_created?: string;
      author?: string;
      note?: string;
      customer_note?: boolean;
      added_by_user?: boolean;
    }[]
  >(`/orders/${orderId}/notes?per_page=100`);
  if (!res.ok || !res.data) return { ok: false, error: res.error };

  return {
    ok: true,
    data: res.data.map((n) => ({
      id: n.id,
      date: String(n.date_created ?? ""),
      author: String(n.author ?? ""),
      content: String(n.note ?? "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
      toCustomer: Boolean(n.customer_note),
      bySystem: !n.added_by_user,
    })),
  };
}

/**
 * Adds a note to an order.
 *
 * With `toCustomer` on, WooCommerce emails it to the buyer — which is
 * how you tell someone their bank transfer arrived, or that a size went
 * out of stock, without leaving the panel. Off, it is a private note
 * only the shop sees.
 */
export async function addOrderNote(
  orderId: number,
  note: string,
  toCustomer = false
): Promise<WriteResult<{ id: number }>> {
  const text = note.trim();
  if (!text) return { ok: false, error: "Lege notitie." };
  return call<{ id: number }>(`/orders/${orderId}/notes`, {
    method: "POST",
    body: JSON.stringify({ note: text, customer_note: toCustomer }),
  });
}

/* ------------------------------------------------------------------ *
 * The 4=3 discount, as something WooCommerce actually charges
 * ------------------------------------------------------------------ */

/**
 * Makes a one-use coupon worth exactly this order's 4=3 discount.
 *
 * The shop's bundle plugin does not run on the Store API: a four-item
 * cart comes back with a discount of zero, every time. So the cart drew
 * €250 and WooCommerce asked for €300, and a customer rightly refused
 * to pay it.
 *
 * A coupon is the one discount WooCommerce understands from the
 * outside. It lands on the order as a real discount line, the gateway
 * is asked for the right amount, and the figure shows up in the shop's
 * own reports rather than only in ours.
 *
 * One per order, used once, expiring the next day — the code is random
 * so it cannot be guessed and reused, and the limit means it could not
 * be spent twice even if it were.
 */
export async function createDealCoupon(
  amount: number,
  note: string
): Promise<WriteResult<{ code: string }>> {
  if (!(amount > 0)) return { ok: false, error: "Geen korting te geven." };

  const code = `hf43-${Math.random().toString(36).slice(2, 10)}`;
  const tomorrow = new Date(Date.now() + 36 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19);

  const res = await call<{ code: string }>("/coupons", {
    method: "POST",
    body: JSON.stringify({
      code,
      discount_type: "fixed_cart",
      amount: amount.toFixed(2),
      individual_use: false,
      usage_limit: 1,
      exclude_sale_items: false,
      free_shipping: false,
      date_expires: tomorrow,
      description: `Automatisch 4=3 · ${note}`,
    }),
  });

  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, data: { code } };
}
