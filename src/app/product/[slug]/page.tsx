import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products as bundled } from "@/data/products";
import { getCatalogue, getCatalogueProduct } from "@/lib/catalogue";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { getContent, resolveSizeChart } from "@/lib/content";

/** Matches the slugify the collection pages use. */
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Nothing is prerendered: a product page fetches its variations one by one,
 * so building hundreds of them against the live shop timed the build out.
 * Each page renders on its first request and is then cached for the same
 * window as the catalogue itself.
 */
export const dynamicParams = true;
export const revalidate = 900;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getCatalogueProduct(slug);

  if (!product) return { title: "Product niet gevonden | HOODFASH" };

  const price = product.salePrice ?? product.regularPrice;
  return {
    title: `${product.name} | HOODFASH`,
    description: `${product.brand}, ${product.name} voor € ${price},-. Premium kwaliteit, binnen 2 werkdagen in huis. 4 Halen = 3 Betalen.`,
    openGraph: {
      title: `${product.name} | HOODFASH`,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product }, { products }] = await Promise.all([
    getCatalogueProduct(slug),
    getCatalogue(),
  ]);

  if (!product) notFound();

  // Same category first, then same brand, so the rail is never empty.
  const scored = products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      product: p,
      score:
        p.categories.filter((c) => product.categories.includes(c)).length * 2 +
        (p.brand === product.brand ? 1 : 0),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((entry) => entry.product);

  const related =
    scored.length > 0
      ? scored
      : products.filter((p) => p.id !== product.id).slice(0, 8);

  const content = await getContent();
  const sizeChart = resolveSizeChart(
    content,
    product.slug,
    product.categories.map(slugify)
  );

  return (
    <ProductDetail
      product={product}
      related={related}
      catalogue={products}
      sizeChart={sizeChart}
    />
  );
}
