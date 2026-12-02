import "server-only";
import { updateTag } from "next/cache";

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
  if (result.ok) updateTag("catalogue");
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
  if (result.ok) updateTag("catalogue");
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
