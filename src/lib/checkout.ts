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
  "https://wp.hoodfash.com";

export const WOO_CHECKOUT_PATH =
  process.env.NEXT_PUBLIC_WOO_CHECKOUT_PATH ?? "/afrekenen/";

export interface HandoffLine {
  /** The WooCommerce product id. Parent id for a variable product. */
  productId: number;
  /** The variation id when the customer picked a size. */
  variationId?: number;
  /** The size as WooCommerce spells it. */
  size?: string;
  /** The form key for that size, e.g. `attribute_maat`. Comes from the shop. */
  sizeKey?: string;
  quantity: number;
  /** Shown to the customer when a line cannot be transferred. */
  name: string;
}

/** Public suffixes that take two labels, so the site is the third. */
const TWO_LABEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "me.uk", "com.au", "net.au", "co.nz", "co.za",
  "com.br", "co.jp", "com.tr",
]);

/**
 * The registrable domain: "hoodfash.com" for hoodfash.com, www.hoodfash.com
 * and wp.hoodfash.com alike. A cookie set on one is sent to the others,
 * which is the whole basis of the checkout hand-off.
 */
function registrableDomain(host: string): string {
  const labels = host.toLowerCase().replace(/\.$/, "").split(".");
  if (labels.length <= 2) return labels.join(".");
  const lastTwo = labels.slice(-2).join(".");
  const take = TWO_LABEL_SUFFIXES.has(lastTwo) ? 3 : 2;
  return labels.slice(-take).join(".");
}

/**
 * Woo's cart cookie lives on the shop's domain, and the browser only sends
 * it from a page on the same registrable domain.
 *
 * This used to ask whether the page sat *under* the shop's host, which held
 * while the shop was the apex and this site a subdomain. It breaks the
 * moment they swap — WordPress on wp.hoodfash.com and the shop on the apex
 * — and the checkout would have fallen back to a cold cart without
 * anything looking wrong. Comparing registrable domains holds either way.
 */
export function canTransferSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const shop = registrableDomain(new URL(WOO_SITE).hostname);
    const here = registrableDomain(window.location.hostname);
    return Boolean(shop) && shop === here;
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
    if (line.size) body.set(line.sizeKey ?? "attribute_size", line.size);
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
    if (line.size) params.set(line.sizeKey ?? "attribute_size", line.size);
  }
  return `${WOO_SITE}/?${params}`;
}

export interface BasketLine {
  slug: string;
  size: string;
  quantity: number;
  name: string;
}

export interface StartCheckoutResult {
  ok: boolean;
  /** Shown to the customer when something could not be transferred. */
  message?: string;
  skipped?: string[];
}

/**
 * The whole way out: resolve the basket into WooCommerce lines, fill the
 * shop's cart, then land the customer on its checkout, where iDEAL and
 * every other gateway already work.
 *
 * On a host that cannot share the cart cookie — a vercel.app preview —
 * there is still a way through for a single item, so the customer is not
 * simply stuck.
 */
export async function startCheckout(
  basket: BasketLine[]
): Promise<StartCheckoutResult> {
  if (basket.length === 0) {
    return { ok: false, message: "Je winkelwagen is leeg." };
  }

  let resolved: HandoffLine[];
  let skipped: string[] = [];

  try {
    const res = await fetch("/api/checkout-lines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lines: basket.map((l) => ({
          slug: l.slug,
          size: l.size,
          quantity: l.quantity,
        })),
      }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.lines?.length) {
      return {
        ok: false,
        message:
          data?.error ??
          "We konden de winkelwagen nu niet doorzetten. Probeer het zo nog eens.",
        skipped: data?.skipped,
      };
    }

    resolved = data.lines as HandoffLine[];
    skipped = (data.skipped as string[]) ?? [];
  } catch {
    return {
      ok: false,
      message: "Geen verbinding. Probeer het zo nog eens.",
    };
  }

  if (!canTransferSession()) {
    // Off the shop's own domain the cookie cannot follow, so the basket
    // cannot be rebuilt. One item can still go over in the URL.
    const first = resolved[0];
    if (first) {
      window.location.href = singleItemUrl(first);
      return {
        ok: true,
        message: "Je wordt doorgestuurd naar de winkel.",
        skipped: resolved.slice(1).map((l) => l.name),
      };
    }
    return { ok: false, message: "Afrekenen kan hier niet." };
  }

  const result = await handoffToWoo(resolved);
  if (!result.ok) {
    return {
      ok: false,
      message: "Doorzetten naar de kassa lukte niet. Probeer het zo nog eens.",
      skipped: [...skipped, ...(result.skipped ?? [])],
    };
  }

  return { ok: true, skipped: [...skipped, ...(result.skipped ?? [])] };
}
