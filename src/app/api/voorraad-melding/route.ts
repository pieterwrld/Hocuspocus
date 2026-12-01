import { NextResponse } from "next/server";
import { addStockAlert, hasBlobStore } from "@/lib/stockAlerts";
import { getProductBySlug } from "@/data/products";

export const runtime = "nodejs";

/** Deliberately loose: enough to reject a typo, not to police addresses. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const { email, slug, size } = (body ?? {}) as {
    email?: unknown;
    slug?: unknown;
    size?: unknown;
  };

  if (typeof email !== "string" || !EMAIL.test(email.trim())) {
    return NextResponse.json(
      { error: "Vul een geldig e-mailadres in." },
      { status: 400 }
    );
  }

  if (typeof slug !== "string") {
    return NextResponse.json({ error: "Onbekend product." }, { status: 400 });
  }

  // Resolved server-side, so the stored record cannot be spoofed by the form.
  const product = getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Onbekend product." }, { status: 404 });
  }

  const chosen =
    typeof size === "string" && product.sizes.includes(size) ? size : null;

  if (!hasBlobStore()) {
    return NextResponse.json(
      {
        error:
          "Aanmelden kan nu niet. Stuur ons een appje, dan houden we het voor je bij.",
      },
      { status: 503 }
    );
  }

  try {
    await addStockAlert({
      email: email.trim(),
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      size: chosen,
      createdAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Aanmelden lukte niet. Probeer het zo nog eens." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
