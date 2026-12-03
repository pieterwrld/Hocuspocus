import { NextResponse } from "next/server";
import { dealSavings, unitsOf } from "@/lib/deal";
import { getCatalogue } from "@/lib/catalogue";
import { createDealCoupon } from "@/lib/wooAdmin";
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
 * WooCommerce works out shipping, tax and coupons, so the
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

  /**
   * The basket is resolved from the catalogue, not from the shop.
   *
   * This used to call the shop once per line, and each of those calls
   * fetched that product's sizes one request at a time — the better part
   * of a hundred connections opened at the instant someone pressed
   * checkout, on a host that answers a burst with a bare 503. Those
   * refusals were then read as "this product does not exist" and the
   * items were dropped.
   *
   * The catalogue already holds everything needed to buy a size: the
   * product id, and the variation id behind each size. It is read once
   * every fifteen minutes and shared by every visitor, so this costs the
   * shop nothing at all.
   *
   * It only lists what is in stock, which is exactly right here: a size
   * that has sold out since the basket was filled is not in it, and the
   * customer is told rather than sold something that is gone.
   */
  const { products: catalogue } = await getCatalogue();
  const bySlug = new Map(catalogue.map((p) => [p.slug, p]));

  for (const { slug, size, quantity } of wanted) {
    const product = bySlug.get(slug);
    if (!product) {
      skipped.push(slug || "onbekend artikel");
      continue;
    }

    // Match the size the way a person would, not byte for byte.
    const label = size
      ? Object.keys(product.sizeIds ?? {}).find(
          (s) => s.toLowerCase() === size.toLowerCase()
        )
      : undefined;
    const variationId = label ? product.sizeIds?.[label] : undefined;

    if (product.isVariable && !variationId) {
      skipped.push(`${product.name}${size ? ` (maat ${size})` : ""}`);
      continue;
    }

    const attribute = (product.sizeAttributeKey ?? "attribute_size").replace(
      /^attribute_/,
      ""
    );
    const added = await addItem(token, {
      id: variationId ?? product.id,
      quantity,
      variation: label ? [{ attribute, value: label }] : undefined,
    });

    if (!added.ok || !added.data) {
      skipped.push(product.name);
      continue;
    }
    token = added.token ?? token;
  }

  /**
   * Nothing is quietly left out of a basket.
   *
   * A line that could not be added used to be dropped and the rest
   * charged — so a basket of four worth €300 was offered at €59.99 with
   * a note underneath, and a "place order" button under that. Whatever
   * the reason, the honest answer is to stop and say which items are the
   * problem, not to sell someone a quarter of what they chose.
   */
  if (skipped.length > 0) {
    return NextResponse.json(
      {
        error:
          skipped.length === 1
            ? "Eén artikel uit je winkelwagen is op dit moment niet te bestellen. Haal het eruit of probeer het zo nog eens."
            : "Een paar artikelen uit je winkelwagen zijn op dit moment niet te bestellen. Haal ze eruit of probeer het zo nog eens.",
        skipped,
      },
      { status: 409 }
    );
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

  /**
   * The 4=3 discount, worked out from the shop's own line prices.
   *
   * It has to be worked out here because the shop does not do it: the
   * bundle plugin never runs on the Store API, so a four-item cart comes
   * back with a discount of zero. That is how a customer came to see
   * €250 in the cart and be asked for €300 at the till.
   *
   * The prices come from the cart WooCommerce just returned, not from
   * the browser, so a stale price in someone's tab cannot buy a bigger
   * discount than the goods are worth.
   */
  const dealDiscount = dealSavings(unitsOf(settled.lines));

  if (quoteOnly) {
    return NextResponse.json({
      ok: true,
      quote: true,
      // Handed to the browser so placing the order can use this very
      // cart instead of building an identical one from scratch.
      cartToken: token,
      itemCount: settled.itemCount,
      // The quote states the figure the order will carry, discount and
      // all, so the checkout page and the bill cannot disagree.
      totals:
        dealDiscount > 0
          ? {
              ...settled.totals,
              discount:
                Math.round((settled.totals.discount + dealDiscount) * 100) / 100,
              total: Math.max(
                0,
                Math.round((settled.totals.total - dealDiscount) * 100) / 100
              ),
            }
          : settled.totals,
      dealDiscount,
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

  /**
   * Put the discount on the real cart before anything is charged.
   *
   * A coupon is the only discount WooCommerce takes from the outside,
   * and it lands on the order as a proper discount line, so the gateway
   * asks for the right amount and the shop's own reports show it.
   *
   * If it cannot be applied the order is refused rather than placed at
   * full price. Blocking a sale is bad; charging someone fifty euros
   * more than the cart promised is worse, and it is the kind of mistake
   * that ends with a chargeback and a review.
   */
  if (dealDiscount > 0) {
    const before = settled.totals.discount;
    // What the checkout page showed, and therefore the most this order
    // may ever come to.
    const expectedTotal =
      Math.round(Math.max(0, settled.totals.total - dealDiscount) * 100) / 100;
    const made = await createDealCoupon(
      dealDiscount,
      `${settled.itemCount} artikelen`
    );

    const applied = made.ok && made.data
      ? await applyCoupon(token, made.data.code)
      : null;

    if (!applied?.ok || !applied.data) {
      return NextResponse.json(
        {
          error:
            "De 4 = 3 korting kon niet worden vastgelegd. Probeer het zo nog een keer, je betaalt nooit meer dan in je winkelwagen staat.",
          skipped,
        },
        { status: 502 }
      );
    }

    settled = applied.data;
    token = applied.token ?? token;

    /**
     * Take the free rate again if the discount knocked it off.
     *
     * Free shipping is earned on the amount before coupons, so the
     * option survives — but WooCommerce re-rates the cart when a coupon
     * lands and can leave a paid one selected. Without this the customer
     * is quietly charged €9.99 on an order that earned free delivery.
     */
    const freeAfter = settled.shippingRates.find((r) => r.price === 0);
    if (
      freeAfter &&
      !freeAfter.selected &&
      settled.shippingPackageId !== null
    ) {
      const refreed = await selectShippingRate(
        token,
        settled.shippingPackageId,
        freeAfter.id
      );
      if (refreed.ok && refreed.data) {
        settled = refreed.data;
        token = refreed.token ?? token;
      }
    }

    /**
     * Check the bill, not just the discount.
     *
     * Comparing only the discount would miss a shipping rate that moved
     * underneath it. This compares what the shop will now charge against
     * what the checkout page promised, to the cent, and refuses the
     * order if they differ.
     */
    const gained = settled.totals.discount - before;
    const offBy = Math.abs(settled.totals.total - expectedTotal);
    if (Math.abs(gained - dealDiscount) > 0.01 || offBy > 0.01) {
      return NextResponse.json(
        {
          error:
            "De korting kwam niet goed aan bij de winkel. We hebben de bestelling niet geplaatst, zodat je niet te veel betaalt.",
          skipped,
        },
        { status: 502 }
      );
    }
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
