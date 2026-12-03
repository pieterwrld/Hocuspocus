import { Suspense } from "react";
import type { Metadata } from "next";
import { categories } from "@/data/products";
import { getCatalogue } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { categoryTiles, imageForHref } from "@/data/site";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { CollectionView } from "@/components/shop/CollectionView";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The top-level nav entries that stand for a bundle of categories. */
const GROUPS: Record<string, { label: string; slugs: string[] }> = {
  mannen: {
    label: "Mannen",
    slugs: [
      "schoenen-heren", "winterjassen", "high-end-shirts", "t-shirts",
      "voetbalshirts", "tussenjassen", "trainingspakken", "truien-hoodies",
      "truien", "hoodies", "jeans", "zomerjassen", "bodywarmers",
      "slippers-sandalen", "heren-tassen",
    ],
  },
  dames: {
    label: "Dames",
    slugs: ["winterjassen-dames", "sieraden", "schoenen-dames", "dames-tassen"],
  },
  accessoires: {
    label: "Accessoires",
    slugs: [
      "petten", "zonnebrillen", "heren-tassen", "horloges", "riemen",
      "wallets", "parfums", "mutsen", "exclusief",
    ],
  },
};

async function resolve(slug: string) {
  const group = GROUPS[slug];
  const targets = group ? group.slugs : [slug];

  // Live from WooCommerce, with the bundled catalogue standing in when the
  // shop cannot be reached.
  const { products } = await getCatalogue();

  const isSalePage = slug === "80-sale";
  const matched = products.filter((p) => {
    if (p.categories.some((c) => targets.includes(slugify(c)))) return true;
    // The backend sale-sync misses products; catch every on-sale item here.
    if (isSalePage && p.salePrice !== null) return true;
    return false;
  });

  // A collection can be given its own running order in the admin panel.
  // Without one it keeps the order the shop itself returns.
  const { categoryOrder } = await getContent();
  const wanted = categoryOrder?.[slug] ?? [];
  if (wanted.length > 0) {
    const rank = new Map(wanted.map((productSlug, i) => [productSlug, i]));
    const far = Number.MAX_SAFE_INTEGER;
    matched.sort((a, b) => (rank.get(a.slug) ?? far) - (rank.get(b.slug) ?? far));
  }

  const tile = categoryTiles.find((t) => t.slug === slug);
  const category = categories.find((c) => c.slug === slug);

  const label =
    group?.label ??
    tile?.label ??
    (category
      ? category.name.charAt(0) + category.name.slice(1).toLowerCase()
      : slug.replace(/-/g, " ").replace(/^./, (m) => m.toUpperCase()));

  const image =
    tile?.image ??
    imageForHref(`/collectie/${slug}`) ??
    category?.image ??
    matched[0]?.image ??
    categoryTiles.find((t) => group?.slugs.includes(t.slug))?.image;

  return { label, image, matched };
}

/** Rendered on first request and cached, not built against the live shop. */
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
  const { label, matched, image } = await resolve(slug);
  return {
    title: `${label} | HOODFASH`,
    description: `Shop ${label} bij HOODFASH. ${matched.length} producten, premium kwaliteit en 4 Halen = 3 Betalen.`,
    alternates: { canonical: `/collectie/${slug}` },
    openGraph: image ? { images: [{ url: image }] } : undefined,
  };
}

export default async function CollectionCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { label, image, matched } = await resolve(slug);

  return (
    <main>
      <CollectionHero
        title={label}
        count={matched.length}
        image={image}
        description={`Onze selectie ${label.toLowerCase()}, zorgvuldig uitgezocht en direct uit voorraad leverbaar.`}
      />

      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <CollectionView
          products={matched}
          title={label}
          initialSort={slug === "nieuw" ? "newest" : undefined}
        />
      </Suspense>
    </main>
  );
}
