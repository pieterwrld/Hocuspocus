import "server-only";
import { addItem, createCart, updateCustomer } from "./storeCart";
import { getCatalogue } from "./catalogue";
import { getProduct } from "./woo";
import { dealConfig } from "@/data/products";

/**
 * Builds a real basket on the shop and reports what it costs there.
 *
 * Two numbers on this site are worked out in the browser rather than
 * asked for: the 4=3 discount and, through it, the cart's total. If
 * WooCommerce bills those differently, a customer sees one price in the
 * cart and another at the till — which is the worst possible moment to
 * change your mind about a price.
 *
 * Rather than reason about whether the shop's bundle plugin matches our
 * arithmetic, this puts four items in a real cart and reads back what
 * the shop says. Nothing is ordered: an abandoned guest cart expires on
 * its own.
 */

export interface CartCheck {
  ok: boolean;
  error?: string;
  /** What we put in. */
  items: { name: string; price: number }[];
  /** Before any discount, as we and the shop each see it. */
  ourSubtotal: number;
  shopSubtotal: number;
  /** The 4=3 discount, ours computed and the shop's actual. */
  ourDealDiscount: number;
  shopDiscount: number;
  shopShipping: number;
  shopTotal: number;
  /** True when our arithmetic and the shop's agree to the cent. */
  agrees: boolean;
}

/** Our own 4=3: per block of four, the cheapest of the block is free. */
function ourDeal(prices: number[]): number {
  const { buyQuantity, payQuantity } = dealConfig;
  const sorted = [...prices].sort((a, b) => a - b);
  const blocks = Math.floor(sorted.length / buyQuantity);
  const free = blocks * (buyQuantity - payQuantity);
  return sorted.slice(0, free).reduce((sum, p) => sum + p, 0);
}

export async function checkCartMath(): Promise<CartCheck> {
  const empty: CartCheck = {
    ok: false,
    items: [],
    ourSubtotal: 0,
    shopSubtotal: 0,
    ourDealDiscount: 0,
    shopDiscount: 0,
    shopShipping: 0,
    shopTotal: 0,
    agrees: false,
  };

  const { products, live } = await getCatalogue();
  if (!live) return { ...empty, error: "De live winkel is nu niet bereikbaar." };

  // Four in-stock products with a size, so every line is really buyable.
  const picks = products
    .filter((p) => p.inStock && p.sizes.length > 0)
    .slice(0, dealConfig.buyQuantity);

  if (picks.length < dealConfig.buyQuantity) {
    return { ...empty, error: "Te weinig leverbare producten om te testen." };
  }

  const cart = await createCart();
  if (!cart.ok || !cart.data) {
    return { ...empty, error: cart.error ?? "Geen winkelwagen gekregen." };
  }
  let token = cart.data.token;

  const items: { name: string; price: number }[] = [];
  for (const pick of picks) {
    const full = await getProduct(pick.slug).catch(() => null);
    if (!full) continue;
    const variant = full.variants[0];
    if (full.isVariable && !variant) continue;

    const attribute = full.sizeAttributeKey.replace(/^attribute_/, "");
    const added = await addItem(token, {
      id: variant?.id ?? full.id,
      quantity: 1,
      variation: variant ? [{ attribute, value: variant.label }] : undefined,
    });
    if (!added.ok || !added.data) continue;
    token = added.token ?? token;
    items.push({ name: pick.name, price: pick.salePrice ?? pick.regularPrice });
  }

  if (items.length < dealConfig.buyQuantity) {
    return { ...empty, error: "Niet alle testartikelen konden in de wagen." };
  }

  // An address, so the shop rates shipping and settles the totals.
  const withCustomer = await updateCustomer(token, {
    first_name: "Controle",
    last_name: "Test",
    address_1: "Dam 1",
    city: "Amsterdam",
    postcode: "1012 JS",
    country: "NL",
  });
  if (!withCustomer.ok || !withCustomer.data) {
    return { ...empty, error: withCustomer.error ?? "De winkel weigerde het adres." };
  }

  const shop = withCustomer.data.totals;
  const ourSubtotal = items.reduce((sum, i) => sum + i.price, 0);
  const ourDealDiscount = ourDeal(items.map((i) => i.price));

  // To the cent, because that is the unit a customer is charged in.
  const cents = (value: number) => Math.round(value * 100);

  return {
    ok: true,
    items,
    ourSubtotal,
    shopSubtotal: shop.subtotal,
    ourDealDiscount,
    shopDiscount: shop.discount,
    shopShipping: shop.shipping,
    shopTotal: shop.total,
    agrees:
      cents(ourSubtotal) === cents(shop.subtotal) &&
      cents(ourDealDiscount) === cents(shop.discount),
  };
}
