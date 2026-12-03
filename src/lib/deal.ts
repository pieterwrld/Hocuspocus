import { dealConfig } from "@/data/products";

/**
 * The 4=3 rule, in one place.
 *
 * It lived twice: once in the browser to draw the cart, once in the
 * self-test. Neither was the one that charged anybody, because the shop
 * was assumed to apply its own — and it does not. Through the Store API
 * WooCommerce reports no discount at all, so a customer saw €250 in the
 * cart and was asked for €300 at the till.
 *
 * So this is now the single definition, and the checkout applies it to
 * the real order as a coupon rather than trusting the shop to find it.
 *
 * Per block of four units the cheapest of that block is free. Units,
 * not lines: two of the same jumper are two units.
 */
export function dealSavings(unitPrices: number[]): number {
  const { buyQuantity, payQuantity } = dealConfig;
  const freePerBlock = buyQuantity - payQuantity;
  if (freePerBlock <= 0 || unitPrices.length < buyQuantity) return 0;

  const sorted = [...unitPrices].sort((a, b) => a - b);
  const freeUnits = Math.floor(sorted.length / buyQuantity) * freePerBlock;

  const saved = sorted
    .slice(0, freeUnits)
    .reduce((sum, price) => sum + price, 0);

  // Money, so never a fraction of a cent out.
  return Math.round(saved * 100) / 100;
}

/** Expands cart lines into one entry per unit, which is what the rule counts. */
export function unitsOf(lines: { price: number; quantity: number }[]): number[] {
  const units: number[] = [];
  for (const line of lines) {
    for (let i = 0; i < line.quantity; i += 1) units.push(line.price);
  }
  return units;
}
