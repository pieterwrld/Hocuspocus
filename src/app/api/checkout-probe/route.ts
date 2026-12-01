import { NextResponse } from "next/server";
import { addItem, createCart } from "@/lib/storeCart";
import { getProduct } from "@/lib/woo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Proves the Store API will let us build a cart and tells us which payment
 * methods that cart offers. A checkout of our own stands or falls on this,
 * and this container cannot reach the shop, so the deployed app checks.
 *
 * It creates a throwaway guest cart on the shop. Nothing is ordered and no
 * order is placed; an abandoned guest cart expires on its own.
 */
export async function GET(request: Request) {
  const slug =
    new URL(request.url).searchParams.get("slug") ??
    "canada-goose-macmillan-antracit-black-label";

  const product = await getProduct(slug).catch(() => null);
  if (!product) {
    return NextResponse.json({ step: "product", ok: false, slug }, { status: 404 });
  }

  const variant = product.variants[0];

  const cart = await createCart();
  if (!cart.ok || !cart.data) {
    return NextResponse.json(
      { step: "createCart", ok: false, error: cart.error },
      { status: 502 }
    );
  }

  const attributeName = product.sizeAttributeKey.replace(/^attribute_/, "");

  const added = await addItem(cart.data.token, {
    id: product.isVariable ? variant?.id ?? product.id : product.id,
    quantity: 1,
    variation: variant
      ? [{ attribute: attributeName, value: variant.label }]
      : undefined,
  });

  return NextResponse.json({
    product: {
      slug,
      id: product.id,
      name: product.name,
      isVariable: product.isVariable,
      sizeAttributeKey: product.sizeAttributeKey,
      variant: variant ? { id: variant.id, label: variant.label } : null,
    },
    createCart: { ok: cart.ok, itemCount: cart.data.itemCount },
    addItem: {
      ok: added.ok,
      code: added.code,
      error: added.error,
      itemCount: added.data?.itemCount,
      totals: added.data?.totals,
      paymentMethods: added.data?.paymentMethods,
      cartErrors: added.data?.errors,
    },
  });
}
