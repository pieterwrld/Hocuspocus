/**
 * Hands the basket over to the live WooCommerce checkout.
 *
 * The Store API's own cart only offers Tikkie and bank transfer, so a fully
 * headless checkout would silently drop iDEAL. Instead the customer finishes
 * on the shop's existing checkout, where every gateway and plugin already
 * works. We just need Woo's cart session to contain the right lines first.
 */

export const WOO_SITE =
  process.env.NEXT_PUBLIC_WOO_SITE_URL?.replace(/\/$/, "") ??
  "https://hoodfash.com";

export const WOO_CHECKOUT_PATH =
  process.env.NEXT_PUBLIC_WOO_CHECKOUT_PATH ?? "/afrekenen/";

export interface HandoffLine {
  /** The WooCommerce product id. Parent id for a variable product. */
  productId: number;
  /** The variation id when the customer picked a size. */
  variationId?: number;
  /** The size as WooCommerce spells it, used for the attribute_size key. */
  size?: string;
  quantity: number;
  /** Shown to the customer when a line cannot be transferred. */
  name: string;
}

/**
 * Woo's cart cookie lives on the shop's domain. The browser only sends it
 * from a page on the same registrable domain, so the hand-off works from
 * new.hoodfash.com but not from a vercel.app preview.
 */
export function canTransferSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const shopHost = new URL(WOO_SITE).hostname.replace(/^www\./, "");
    const here = window.location.hostname.replace(/^www\./, "");
    return here === shopHost || here.endsWith(`.${shopHost}`);
  } catch {
    return false;
  }
}

/**
 * Adds one line to Woo's cart with a classic form post.
 *
 * `no-cors` keeps the browser from demanding CORS headers the shop does not
 * send; the response is opaque, which is fine because we only need the side
 * effect. A form-encoded body is CORS-safelisted, so the request goes out as
 * a simple request with no preflight. Cookies ride along because the two
 * hosts share a registrable domain.
 */
async function addLine(line: HandoffLine): Promise<void> {
  const body = new URLSearchParams();
  body.set("add-to-cart", String(line.productId));
  body.set("quantity", String(line.quantity));
  if (line.variationId) {
    body.set("variation_id", String(line.variationId));
    if (line.size) body.set("attribute_size", line.size);
  }

  await fetch(`${WOO_SITE}/`, {
    method: "POST",
    mode: "no-cors",
    credentials: "include",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });
}

export interface HandoffResult {
  ok: boolean;
  /** Why we could not transfer, for showing the customer. */
  reason?: "cross-site" | "no-lines" | "failed";
  /** Lines with no WooCommerce id, which cannot be transferred. */
  skipped?: string[];
}

/**
 * Fills the shop's cart, then sends the customer to its checkout.
 * Lines are added one at a time because Woo's classic handler takes one
 * product per request.
 */
export async function handoffToWoo(
  lines: HandoffLine[]
): Promise<HandoffResult> {
  const transferable = lines.filter((l) => Number.isFinite(l.productId) && l.productId > 0);
  const skipped = lines.filter((l) => !transferable.includes(l)).map((l) => l.name);

  if (transferable.length === 0) {
    return { ok: false, reason: "no-lines", skipped };
  }
  if (!canTransferSession()) {
    return { ok: false, reason: "cross-site", skipped };
  }

  try {
    for (const line of transferable) {
      await addLine(line);
    }
  } catch {
    return { ok: false, reason: "failed", skipped };
  }

  // A hard navigation is deliberate: the destination is the WordPress shop
  // on another origin, not a route in this app.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = `${WOO_SITE}${WOO_CHECKOUT_PATH}`;
  return { ok: true, skipped };
}

/**
 * A single product's add-to-cart URL on the shop, used as the fallback when
 * the session cannot be transferred: the customer lands on the live shop
 * with that item already in their basket.
 */
export function singleItemUrl(line: HandoffLine): string {
  const params = new URLSearchParams();
  params.set("add-to-cart", String(line.productId));
  params.set("quantity", String(line.quantity));
  if (line.variationId) {
    params.set("variation_id", String(line.variationId));
    if (line.size) params.set("attribute_size", line.size);
  }
  return `${WOO_SITE}/?${params}`;
}
