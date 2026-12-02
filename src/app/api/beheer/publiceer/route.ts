import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin-auth";
import { canWriteToWoo, createProduct } from "@/lib/wooAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Puts a new product into WooCommerce.
 *
 * The shop is the record, not this panel: the product is created there,
 * and the storefront picks it up on its next read. Everything the AI
 * suggested has passed through a human by the time it gets here — the
 * panel shows the fields and this route takes what was submitted, not
 * what the model said.
 */

const str = (value: unknown, max = 300) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const strings = (value: unknown, max: number) =>
  Array.isArray(value)
    ? [...new Set(value.map((v) => str(v, 40)).filter(Boolean))].slice(0, max)
    : [];

export async function POST(request: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
  }
  if (!canWriteToWoo()) {
    return NextResponse.json(
      { error: "Geen schrijfsleutel voor WooCommerce ingesteld." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const price = str(body.regularPrice, 20).replace(",", ".");
  const sale = str(body.salePrice, 20).replace(",", ".");

  if (price && Number.isNaN(Number(price))) {
    return NextResponse.json({ error: "De prijs is geen getal." }, { status: 400 });
  }
  if (sale && Number.isNaN(Number(sale))) {
    return NextResponse.json({ error: "De actieprijs is geen getal." }, { status: 400 });
  }
  if (sale && price && Number(sale) > Number(price)) {
    return NextResponse.json(
      { error: "De actieprijs is hoger dan de normale prijs." },
      { status: 400 }
    );
  }

  const imageUrls = strings(body.imageUrls, 6).filter((u) =>
    /^https:\/\//.test(u)
  );
  if (imageUrls.length === 0) {
    return NextResponse.json(
      { error: "Er is geen foto om mee te sturen." },
      { status: 400 }
    );
  }

  const categoryIds = Array.isArray(body.categoryIds)
    ? body.categoryIds
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0)
        .slice(0, 8)
    : [];

  const result = await createProduct({
    name: str(body.name, 140),
    description: str(body.description, 1200),
    categoryIds,
    imageUrls,
    regularPrice: price,
    salePrice: sale,
    sizes: strings(body.sizes, 20),
    colours: strings(body.colours, 4),
    draft: body.draft === true,
  });

  if (!result.ok || !result.data) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  return NextResponse.json({ ok: true, product: result.data });
}
