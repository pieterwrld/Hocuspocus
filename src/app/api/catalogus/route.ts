import { NextResponse } from "next/server";
import { getCatalogue } from "@/lib/catalogue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The catalogue for the pieces of UI that live in the layout rather than on
 * a page: search and the cart's upsell rail. Shipping the whole list inside
 * every page's HTML would cost every visitor; this is fetched once, lazily,
 * the first time one of them opens.
 *
 * Read-only, and the gallery is dropped because neither surface shows it.
 */
export async function GET() {
  const { products, live } = await getCatalogue();

  const trimmed = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.image,
    gallery: [],
    regularPrice: p.regularPrice,
    salePrice: p.salePrice,
    categories: p.categories,
    brand: p.brand,
    inStock: p.inStock,
    sizes: p.sizes,
    badge: p.badge,
  }));

  return NextResponse.json(
    { products: trimmed, live },
    {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      },
    }
  );
}
