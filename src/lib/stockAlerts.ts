import "server-only";
import { head, put } from "@vercel/blob";

const BLOB_PATH = "content/stock-alerts.json";

export interface StockAlert {
  name: string;
  email: string;
  phone?: string;
  productId: number;
  productName: string;
  productSlug: string;
  size: string | null;
  createdAt: string;
  /** Set once the shop has mailed this person, from the admin panel. */
  notifiedAt?: string;
}

export const hasBlobStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Keeps the document from growing without bound. */
const MAX_ALERTS = 5000;

export async function readStockAlerts(): Promise<StockAlert[]> {
  if (!hasBlobStore()) return [];
  try {
    const meta = await head(BLOB_PATH);
    const res = await fetch(meta.url, { cache: "no-store" });
    if (!res.ok) return [];
    const stored = await res.json();
    return Array.isArray(stored) ? (stored as StockAlert[]) : [];
  } catch {
    // No document yet, or the store is unreachable.
    return [];
  }
}

/**
 * Records one back-in-stock request. Signing up twice for the same product
 * and size only refreshes the date, so a list stays usable.
 */
export async function addStockAlert(alert: StockAlert): Promise<void> {
  if (!hasBlobStore()) {
    throw new Error(
      "Geen Blob-opslag gekoppeld. Zet BLOB_READ_WRITE_TOKEN in de omgeving."
    );
  }

  const current = await readStockAlerts();
  const email = alert.email.trim().toLowerCase();
  const rest = current.filter(
    (a) =>
      !(
        a.email.trim().toLowerCase() === email &&
        a.productId === alert.productId &&
        (a.size ?? null) === (alert.size ?? null)
      )
  );

  const next = [{ ...alert, email }, ...rest].slice(0, MAX_ALERTS);

  await put(BLOB_PATH, JSON.stringify(next, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

/** Overwrites the whole list; used when marking people as notified. */
export async function saveStockAlerts(next: StockAlert[]): Promise<void> {
  if (!hasBlobStore()) {
    throw new Error(
      "Geen Blob-opslag gekoppeld. Zet BLOB_READ_WRITE_TOKEN in de omgeving."
    );
  }
  await put(BLOB_PATH, JSON.stringify(next.slice(0, MAX_ALERTS), null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}
