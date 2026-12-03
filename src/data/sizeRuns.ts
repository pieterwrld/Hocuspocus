import type { Product } from "./products";

/**
 * The shop lists every size a product is made in and greys out the ones that
 * are gone, so a shopper can ask to be told when their size returns. Our
 * catalogue only carries the sizes still buyable, which is the same split
 * WooCommerce makes: the attribute holds the whole run, the variations hold
 * what is in stock. These runs stand in for that attribute.
 */
const CLOTHING = ["XS", "S", "M", "L", "XL", "XXL"];
const JEANS = ["28", "29", "30", "31", "32", "33", "34", "36"];
const SHOES = ["39", "40", "41", "42", "43", "44", "45", "46"];

const isNumeric = (value: string) => /^\d+$/.test(value);

/** Keeps a run in its natural order rather than alphabetical. */
function orderFor(run: string[]): (a: string, b: string) => number {
  return (a, b) => {
    const ai = run.indexOf(a);
    const bi = run.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    if (isNumeric(a) && isNumeric(b)) return Number(a) - Number(b);
    return a.localeCompare(b, "nl");
  };
}

/**
 * Every size this product is made in, buyable or not. A product whose sizes
 * fall outside the known runs (One Size, a single odd label) keeps exactly
 * what it has, so nothing is invented.
 */
export function fullSizeRun(product: Product): string[] {
  const own = product.sizes;
  if (own.length === 0) return [];

  const numeric = own.filter(isNumeric).map(Number);
  let run: string[] | null = null;

  if (numeric.length > 0 && numeric.length === own.length) {
    const max = Math.max(...numeric);
    const min = Math.min(...numeric);
    if (min >= 36 && max <= 48) run = SHOES;
    else if (min >= 24 && max <= 40) run = JEANS;
  } else if (own.some((s) => CLOTHING.includes(s.toUpperCase()))) {
    run = CLOTHING;
  }

  if (!run) return own;

  const merged = [...new Set([...run, ...own])];
  return merged.sort(orderFor(run));
}
