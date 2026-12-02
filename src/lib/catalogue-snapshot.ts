import "server-only";
import { head, put } from "@vercel/blob";
import type { Product } from "@/data/products";

/**
 * The last catalogue the shop managed to hand over, kept.
 *
 * When the shop cannot be read the storefront used to fall back to the
 * hundred-odd products bundled into the code — a demo set from months
 * ago, with slugs that no longer exist. A customer looking for a coat
 * that is sitting in the warehouse was told it did not exist.
 *
 * That happened again today, and not through any fault of the shop's:
 * the host's CDN started answering the product API with a bot
 * verification page, which a server cannot click through. The whole
 * catalogue vanished behind a captcha.
 *
 * So every complete read is written down. When the next one fails, the
 * real catalogue from fifteen minutes ago stands in instead of a demo
 * set from the spring. It is not perfect — a price may have moved, a
 * size may have sold out — but it is this shop's actual stock, and the
 * cart checks every line against the live shop before anyone pays.
 */

const PATH = "catalogue/last-good.json";

export interface Snapshot {
  savedAt: string;
  products: Product[];
}

const hasStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Writes the catalogue down. Never throws: this must not fail a page. */
export async function saveSnapshot(products: Product[]): Promise<void> {
  if (!hasStore() || products.length === 0) return;
  try {
    const payload: Snapshot = {
      savedAt: new Date().toISOString(),
      products,
    };
    await put(PATH, JSON.stringify(payload), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } catch {
    // Keeping a copy is a courtesy, not a requirement.
  }
}

/** The last catalogue that came back whole, or nothing. */
export async function readSnapshot(): Promise<Snapshot | null> {
  if (!hasStore()) return null;
  try {
    const meta = await head(PATH);
    const res = await fetch(meta.url, { cache: "no-store" });
    if (!res.ok) return null;
    const stored = (await res.json()) as Snapshot;
    return Array.isArray(stored?.products) && stored.products.length > 0
      ? stored
      : null;
  } catch {
    return null;
  }
}
