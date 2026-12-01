import { NextResponse } from "next/server";
import { getProduct } from "@/lib/woo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Turns the basket into lines WooCommerce can take.
 *
 * A size is picked by label — "L" — but Woo's cart wants the id of the
 * variation that carries it. Only the product's own variations know that,
 * and resolving them here rather than in the browser keeps it off the
 * Store API's CORS rules and reuses the cached read the shop already has.
 *
 * Read-only: this looks products up, it never writes.
 */

interface Incoming {
  slug?: unknown;
  size?: unknown;
  quantity?: unknown;
}

export interface ResolvedLine {
  productId: number;
  variationId?: number;
  size?: string;
  sizeKey?: string;
  quantity: number;
  name: string;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const incoming = (body as { lines?: Incoming[] })?.lines;
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return NextResponse.json({ error: "Lege winkelwagen." }, { status: 400 });
  }

  const resolved: ResolvedLine[] = [];
  const skipped: string[] = [];

  for (const raw of incoming.slice(0, 50)) {
    const slug = typeof raw.slug === "string" ? raw.slug : "";
    const size = typeof raw.size === "string" ? raw.size : undefined;
    const quantity = Math.max(
      1,
      Math.min(99, Number(raw.quantity) || 1)
    );

    const product = slug ? await getProduct(slug).catch(() => null) : null;
    if (!product) {
      skipped.push(slug || "onbekend product");
      continue;
    }

    // A simple product takes no variation; a variable one needs the exact
    // child, matched on the label the shopper picked.
    const variant = size
      ? product.variants.find(
          (v) => v.label.toLowerCase() === size.toLowerCase()
        )
      : undefined;

    if (product.isVariable && !variant) {
      // The size sold out between adding it and checking out, or the shop
      // renamed it. Saying so beats sending a line Woo will reject.
      skipped.push(`${product.name}${size ? ` (maat ${size})` : ""}`);
      continue;
    }

    resolved.push({
      productId: product.id,
      variationId: variant?.id,
      size: variant ? variant.label : undefined,
      sizeKey: product.sizeAttributeKey,
      quantity,
      name: product.name,
    });
  }

  if (resolved.length === 0) {
    return NextResponse.json(
      { error: "Geen van deze artikelen is nog te bestellen.", skipped },
      { status: 409 }
    );
  }

  return NextResponse.json({ lines: resolved, skipped });
}
