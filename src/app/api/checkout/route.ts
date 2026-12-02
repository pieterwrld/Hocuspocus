import { NextResponse } from "next/server";
import {
  addItem,
  applyCoupon,
  createCart,
  placeOrder,
  selectShippingRate,
  updateCustomer,
  type Address,
  type StoreCart,
} from "@/lib/storeCart";
import { getProduct } from "@/lib/woo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Our own checkout, driving the shop's Store API from the server.
 *
 * The whole order is built in one request: a fresh guest cart, the lines,
 * the customer, then the order. Building it in one pass means a half-built
 * cart can never be left behind on the shop, and the customer's details
 * never touch anything but this route.
 *
 * WooCommerce works out shipping, tax, coupons and the 4=3 rule, so the
 * figures the customer pays are the shop's own rather than a second set
 * maintained here that could drift.
 */

interface IncomingLine {
  slug?: unknown;
  size?: unknown;
  quantity?: unknown;
}

const str = (value: unknown, max = 120) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const started = Date.now();
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const email = str(body.email, 200);
  const firstName = str(body.firstName);
  const lastName = str(body.lastName);
  const address1 = str(body.address1, 200);
  const address2 = str(body.address2, 200);
  const postcode = str(body.postcode, 20);
  const city = str(body.city);
  const country = (str(body.country, 2) || "NL").toUpperCase();
  const phone = str(body.phone, 40);
  const note = str(body.note, 500);
  const paymentMethod = str(body.paymentMethod, 40) || "nxt7_tikkie";
  /** Builds the cart and reports the shop's totals without ordering. */
  const quoteOnly = body.quoteOnly === true;

  if (!quoteOnly && !EMAIL.test(email)) {
    return NextResponse.json({ error: "Vul een geldig e-mailadres in." }, { status: 400 });
  }
  if (!quoteOnly) {
    for (const [value, label] of [
      [firstName, "je voornaam"],
      [lastName, "je achternaam"],
      [address1, "je adres"],
      [postcode, "je postcode"],
      [city, "je woonplaats"],
    ] as const) {
      if (!value) {
        return NextResponse.json({ error: `Vul ${label} in.` }, { status: 400 });
      }
    }
  }

  const address: Address = {
    first_name: firstName,
    last_name: lastName,
    address_1: address1,
    address_2: address2 || undefined,
    city,
    postcode,
    country,
    email,
    phone: phone || undefined,
  };

  const lines = Array.isArray(body.lines) ? (body.lines as IncomingLine[]) : [];
  if (lines.length === 0) {
    return NextResponse.json({ error: "Je winkelwagen is leeg." }, { status: 400 });
  }

  /**
   * The quote already built this exact cart on the shop moments ago —
   * the lines, the customer, the discount, the delivery option. Placing
   * the order used to throw that away and build an identical one, six
   * round trips to WordPress before the payment page could even be
   * asked for. Carrying the cart's own token across turns that into
   * one.
   *
   * The token names a guest cart, which is what WooCommerce's own
   * checkout keeps in the browser too. Nothing can be gained by
   * tampering with it: every price and total is computed by the shop
   * from the cart, never from anything this request sends.
   */
  const carried = str(body.cartToken, 200);
  if (!quoteOnly && carried) {
    const fast = await placeOrder(carried, address, paymentMethod, note);
    if (fast.ok && fast.data) {
      console.log(
        `[checkout] hergebruikte winkelwagen, ${Date.now() - started}ms`
      );
      return NextResponse.json({
        ok: true,
        orderId: fast.data.orderId,
        redirectUrl: fast.data.redirectUrl,
        paymentStatus: fast.data.paymentStatus,
        skipped: [],
      });
    }
    // The cart expired, or the shop refused it. Fall through and build a
    // fresh one rather than telling someone their order failed.
    console.log(`[checkout] hergebruik mislukt (${fast.error}), opnieuw opbouwen`);
  }

  // --- a fresh cart, so a stale session can never contaminate an order
  const cart = await createCart();
  if (!cart.ok || !cart.data) {
    return NextResponse.json(
      { error: "De winkel reageerde niet. Probeer het zo nog eens." },
      { status: 502 }
    );
  }

  let token = cart.data.token;
  const skipped: string[] = [];

  /**
   * Look every product up at once. Each lookup also pulls that
   * product's variations, so doing them one after another made a
   * three-item basket wait for three full trips to WordPress before the
   * first thing could even be added to the cart.
   *
   * The adding itself stays sequential: the cart token rotates with each
   * call, so they genuinely cannot overlap.
   */
  const wanted = lines.slice(0, 50).map((raw) => ({
    slug: str(raw.slug, 200),
    size: str(raw.size, 40),
    quantity: Math.max(1, Math.min(99, Number(raw.quantity) || 1)),
  }));

  const resolved = await Promise.all(
    wanted.map((line) =>
      line.slug ? getProduct(line.slug).catch(() => null) : Promise.resolve(null)
    )
  );

  for (const [index, { slug, size, quantity }] of wanted.entries()) {
    const product = resolved[index];
    if (!product) {
      skipped.push(slug || "onbekend artikel");
      continue;
    }

    const variant = size
      ? product.variants.find(
          (v) => v.label.toLowerCase() === size.toLowerCase()
        )
      : undefined;

    if (product.isVariable && !variant) {
      skipped.push(`${product.name}${size ? ` (maat ${size})` : ""}`);
      continue;
    }

    const attribute = product.sizeAttributeKey.replace(/^attribute_/, "");
    const added = await addItem(token, {
      id: variant?.id ?? product.id,
      quantity,
      variation: variant
        ? [{ attribute, value: variant.label }]
        : undefined,
    });

    if (!added.ok || !added.data) {
      skipped.push(product.name);
      continue;
    }
    token = added.token ?? token;
  }

  // A code the shop rejects must not sink the order: the customer is told
  // and can still pay the undiscounted total.
  let couponError: string | null = null;
  const coupon = str(body.coupon, 60);
  if (coupon) {
    const applied = await applyCoupon(token, coupon);
    if (applied.ok) token = applied.token ?? token;
    else couponError = applied.error ?? "Deze kortingscode is niet geldig.";
  }

  // A quote only needs enough of an address for the shop to rate shipping.
  const withCustomer = await updateCustomer(token, address);
  if (!withCustomer.ok || !withCustomer.data) {
    return NextResponse.json(
      { error: withCustomer.error ?? "Je gegevens werden niet geaccepteerd.", skipped },
      { status: 422 }
    );
  }
  token = withCustomer.token ?? token;

  /**
   * Choose the delivery option.
   *
   * WooCommerce rates a package into several options and, until one is
   * chosen, bills whichever happens to sit first in the list. For this
   * shop that is PostNL at 9.99 — so a cart that had earned free
   * shipping was charged for it anyway.
   *
   * Free shipping is not a choice, it is something a basket earns: once
   * the shop rates this package at nothing, that is what it costs, and
   * no selection can talk it back up. Below that the customer picks
   * between standard and registered post, and without a pick the
   * cheapest wins, which is the only default that can never overcharge.
   */
  let settled: StoreCart = withCustomer.data;
  const wantedRate = str(body.shippingRateId, 60);

  if (settled.shippingPackageId !== null && settled.shippingRates.length > 0) {
    const free = settled.shippingRates.find((r) => r.price === 0);
    const cheapest = [...settled.shippingRates].sort((a, b) => a.price - b.price)[0];

    const wanted = wantedRate
      ? settled.shippingRates.find((r) => r.id === wantedRate)
      : undefined;

    const target =
      free ??
      wanted ??
      // Already on the cheapest? Then there is nothing to change.
      (settled.shippingRates.some((r) => r.selected && r.price <= cheapest.price)
        ? undefined
        : cheapest);

    if (target && !target.selected) {
      const chosen = await selectShippingRate(
        token,
        settled.shippingPackageId as number,
        target.id
      );
      // A refused choice is not worth failing an order over: the cart
      // still has a valid rate, it is simply not the one we wanted.
      if (chosen.ok && chosen.data) {
        settled = chosen.data;
        token = chosen.token ?? token;
      }
    }
  }

  if (settled.itemCount === 0) {
    return NextResponse.json(
      { error: "Geen van deze artikelen is nog te bestellen.", skipped },
      { status: 409 }
    );
  }

  if (quoteOnly) {
    return NextResponse.json({
      ok: true,
      quote: true,
      // Handed to the browser so placing the order can use this very
      // cart instead of building an identical one from scratch.
      cartToken: token,
      itemCount: settled.itemCount,
      totals: settled.totals,
      paymentMethods: settled.paymentMethods,
      shippingRates: settled.shippingRates,
      couponError,
      skipped,
    });
  }

  if (!settled.paymentMethods.includes(paymentMethod)) {
    return NextResponse.json(
      {
        error: "Deze betaalmethode is nu niet beschikbaar.",
        available: settled.paymentMethods,
        skipped,
      },
      { status: 409 }
    );
  }

  const order = await placeOrder(token, address, paymentMethod, note);
  if (!order.ok || !order.data) {
    return NextResponse.json(
      { error: order.error ?? "De bestelling kon niet worden geplaatst.", skipped },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderId: order.data.orderId,
    redirectUrl: order.data.redirectUrl,
    paymentStatus: order.data.paymentStatus,
    totals: settled.totals,
    couponError,
    skipped,
  });
}
