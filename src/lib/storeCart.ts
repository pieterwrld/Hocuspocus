import "server-only";
import { CLIENT_UA } from "./client-ua";

/**
 * A guest cart on the live shop, driven over the WooCommerce Store API.
 *
 * The Store API hands out a `Cart-Token` for a guest session. Carrying it
 * here rather than in the browser means no CORS, no cookies on another
 * origin, and the token never leaves the server — the browser only ever
 * sees our own routes.
 *
 * This is what makes a checkout of our own possible: the same endpoints
 * WooCommerce's own block checkout uses, including the iDEAL gateway the
 * shop already runs.
 */

const BASE =
  process.env.WOO_STORE_URL?.replace(/\/$/, "") ??
  "https://wp.hoodfash.com/wp-json/wc/store/v1";

export interface CartTotals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
}

export interface CartPaymentMethod {
  id: string;
  title: string;
  description: string;
}

export interface ShippingRate {
  /** WooCommerce's own id, e.g. "flat_rate:3". */
  id: string;
  name: string;
  /** In euros, not minor units. */
  price: number;
  selected: boolean;
  description: string;
}

export interface StoreCart {
  token: string;
  itemCount: number;
  /**
   * The shop's own price per line, which is what the 4=3 rule is worked
   * out from. The browser's prices are a copy and may be stale; these
   * are what the customer will actually be charged.
   */
  lines: { price: number; quantity: number }[];
  totals: CartTotals;
  paymentMethods: string[];
  /** Every delivery option this address can have. */
  shippingRates: ShippingRate[];
  /** The package the rates belong to; needed to choose one. */
  shippingPackageId: number | null;
  errors: string[];
}

interface RawTotals {
  total_items: string;
  total_shipping: string;
  total_discount: string;
  total_price: string;
  currency_minor_unit: number;
  currency_code: string;
}

const toMajor = (value: string, unit: number) =>
  Number(value ?? 0) / Math.pow(10, unit ?? 2);

export interface StoreResult<T> {
  ok: boolean;
  data?: T;
  token?: string;
  error?: string;
  /** The shop's own wording, which is usually the clearest thing to show. */
  code?: string;
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * One call to the shop's cart, with a second and third try when the
 * answer did not come from the shop at all.
 *
 * WooCommerce always answers in JSON, whatever it thinks of the request
 * — "out of stock", "coupon expired", "not allowed". So anything that
 * is not JSON never reached it: a captcha page from the host's bot
 * protection, an overload page, a proxy error. Those carry no side
 * effect, which is exactly what makes them safe to send again.
 *
 * This matters because the host's protection engages under load and
 * lets go a second later. Without a retry, every customer who happened
 * to press checkout during one of those seconds was told the shop was
 * unreachable; with one, almost all of them simply go through.
 *
 * A refusal that *is* JSON is never retried. The shop has spoken, and
 * asking again would only get the same answer more slowly.
 */
async function storeFetch<T>(
  path: string,
  init: RequestInit & { token?: string; noRetry?: boolean } = {}
): Promise<StoreResult<T>> {
  const { token, noRetry, ...rest } = init;
  const attempts = noRetry ? 1 : 3;
  let lastError = "De winkel reageerde niet.";
  let carried = token;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (attempt > 0) await pause(500 * attempt);

    try {
      const res = await fetch(`${BASE}${path}`, {
        ...rest,
        headers: {
          "User-Agent": CLIENT_UA,
          "Content-Type": "application/json",
          ...(carried ? { "Cart-Token": carried } : {}),
          ...(rest.headers ?? {}),
        },
        cache: "no-store",
      });

      const nextToken = res.headers.get("cart-token") ?? carried;
      const text = await res.text();

      let body: { code?: string; message?: string } | null = null;
      let isJson = true;
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        isJson = false;
      }

      // Not JSON: this never reached WooCommerce. Worth asking again.
      if (!isJson) {
        lastError =
          "De winkel is op dit moment afgeschermd door de beveiliging van de server.";
        continue;
      }

      carried = nextToken ?? carried;

      if (!res.ok) {
        // The shop answered. Its answer will not change on a retry.
        return {
          ok: false,
          token: carried ?? undefined,
          code: body?.code,
          error: body?.message ?? `HTTP ${res.status}`,
        };
      }

      return { ok: true, data: body as T, token: carried ?? undefined };
    } catch (error) {
      // A dropped connection: nothing was processed, so try again.
      lastError = String(error).slice(0, 300);
    }
  }

  return { ok: false, token: carried ?? undefined, error: lastError };
}

interface RawShippingRate {
  rate_id: string;
  name: string;
  price: string;
  currency_minor_unit?: number;
  selected?: boolean;
  description?: string;
}

interface RawCart {
  items: {
    key: string;
    quantity: number;
    prices?: { price?: string; currency_minor_unit?: number };
  }[];
  totals: RawTotals;
  payment_methods?: string[];
  /** One entry per package; this shop ships everything as one. */
  shipping_rates?: { package_id: number; shipping_rates: RawShippingRate[] }[];
  errors?: { message?: string }[];
}

function shape(raw: RawCart, token: string): StoreCart {
  const unit = raw.totals?.currency_minor_unit ?? 2;
  return {
    token,
    itemCount: (raw.items ?? []).reduce((n, i) => n + i.quantity, 0),
    lines: (raw.items ?? []).map((i) => ({
      price: toMajor(i.prices?.price ?? "0", i.prices?.currency_minor_unit ?? unit),
      quantity: i.quantity,
    })),
    totals: {
      subtotal: toMajor(raw.totals?.total_items, unit),
      shipping: toMajor(raw.totals?.total_shipping, unit),
      discount: toMajor(raw.totals?.total_discount, unit),
      total: toMajor(raw.totals?.total_price, unit),
      currency: raw.totals?.currency_code ?? "EUR",
    },
    paymentMethods: raw.payment_methods ?? [],
    shippingRates: (raw.shipping_rates?.[0]?.shipping_rates ?? []).map((r) => ({
      id: r.rate_id,
      name: r.name,
      price: toMajor(r.price, r.currency_minor_unit ?? unit),
      selected: Boolean(r.selected),
      description: r.description ?? "",
    })),
    shippingPackageId: raw.shipping_rates?.[0]?.package_id ?? null,
    errors: (raw.errors ?? []).map((e) => e.message ?? "").filter(Boolean),
  };
}

/**
 * Chooses a delivery option.
 *
 * WooCommerce offers several — PostNL, registered post, free over a
 * threshold — and until one is chosen it quietly uses the first in the
 * list. That meant this checkout always billed the standard rate, even
 * when free shipping was sitting right there and had been earned.
 */
export async function selectShippingRate(
  token: string,
  packageId: number,
  rateId: string
): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart/select-shipping-rate", {
    method: "POST",
    token,
    body: JSON.stringify({ package_id: packageId, rate_id: rateId }),
  });
  if (!res.ok || !res.data) {
    return { ok: false, token: res.token, code: res.code, error: res.error };
  }
  return {
    ok: true,
    data: shape(res.data, res.token ?? token),
    token: res.token ?? token,
  };
}

/** Starts a fresh guest cart and returns its token. */
export async function createCart(): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart");
  if (!res.ok || !res.data || !res.token) {
    return { ok: false, error: res.error ?? "Geen winkelwagen gekregen." };
  }
  return { ok: true, data: shape(res.data, res.token), token: res.token };
}

export interface AddItem {
  id: number;
  quantity: number;
  /** Variation attributes, as WooCommerce names them: [{ attribute, value }]. */
  variation?: { attribute: string; value: string }[];
}

/** Adds one line. The cart token comes back possibly rotated, so it is returned. */
export async function addItem(
  token: string,
  item: AddItem
): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart/add-item", {
    method: "POST",
    token,
    body: JSON.stringify(item),
  });
  if (!res.ok || !res.data) {
    return { ok: false, token: res.token, code: res.code, error: res.error };
  }
  return {
    ok: true,
    data: shape(res.data, res.token ?? token),
    token: res.token ?? token,
  };
}

export async function getCart(token: string): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart", { token });
  if (!res.ok || !res.data) return { ok: false, error: res.error };
  return {
    ok: true,
    data: shape(res.data, res.token ?? token),
    token: res.token ?? token,
  };
}

export interface Address {
  first_name: string;
  last_name: string;
  address_1: string;
  address_2?: string;
  city: string;
  postcode: string;
  country: string;
  email?: string;
  phone?: string;
}

/**
 * Tells the shop who is buying, which is what makes it work out shipping
 * and tax. Woo recalculates the totals, so the figures we show are always
 * its own rather than a second set we maintain here.
 */
export async function updateCustomer(
  token: string,
  billing: Address,
  shipping?: Address
): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart/update-customer", {
    method: "POST",
    token,
    body: JSON.stringify({
      billing_address: billing,
      shipping_address: shipping ?? billing,
    }),
  });
  if (!res.ok || !res.data) {
    return { ok: false, token: res.token, code: res.code, error: res.error };
  }
  return {
    ok: true,
    data: shape(res.data, res.token ?? token),
    token: res.token ?? token,
  };
}

export interface PlacedOrder {
  orderId: number;
  status: string;
  /** Where the customer finishes paying — the bank's iDEAL page. */
  redirectUrl: string | null;
  paymentStatus: string;
}

/**
 * Places the order and hands back where to send the customer to pay.
 *
 * This is the same endpoint WooCommerce's own block checkout posts to, so
 * the gateway, the stock check, the coupons and the shop's own rules all
 * run exactly as they do today.
 */
export async function placeOrder(
  token: string,
  billing: Address,
  paymentMethod: string,
  note?: string
): Promise<StoreResult<PlacedOrder>> {
  const res = await storeFetch<{
    order_id: number;
    status: string;
    payment_result?: { payment_status?: string; redirect_url?: string };
  }>("/checkout", {
    method: "POST",
    // Never sent twice. A retry here could place a second order and ask
    // for a second payment; a customer would rather see an error.
    noRetry: true,
    token,
    body: JSON.stringify({
      billing_address: billing,
      shipping_address: billing,
      customer_note: note ?? "",
      payment_method: paymentMethod,
      payment_data: [],
    }),
  });

  if (!res.ok || !res.data) {
    return { ok: false, code: res.code, error: res.error };
  }

  return {
    ok: true,
    data: {
      orderId: res.data.order_id,
      status: res.data.status,
      redirectUrl: res.data.payment_result?.redirect_url ?? null,
      paymentStatus: res.data.payment_result?.payment_status ?? "unknown",
    },
  };
}

/** Applies a discount code. The shop decides whether it is valid. */
export async function applyCoupon(
  token: string,
  code: string
): Promise<StoreResult<StoreCart>> {
  const res = await storeFetch<RawCart>("/cart/apply-coupon", {
    method: "POST",
    token,
    body: JSON.stringify({ code }),
  });
  if (!res.ok || !res.data) {
    return { ok: false, token: res.token, code: res.code, error: res.error };
  }
  return {
    ok: true,
    data: shape(res.data, res.token ?? token),
    token: res.token ?? token,
  };
}
