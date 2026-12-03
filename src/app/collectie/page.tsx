import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalogue } from "@/lib/catalogue";

/** Live data, cached for the catalogue window rather than frozen at build. */
export const revalidate = 900;
import { categoryTiles } from "@/data/site";
import { CollectionHero } from "@/components/shop/CollectionHero";
import { CollectionView } from "@/components/shop/CollectionView";

export const metadata: Metadata = {
  alternates: { canonical: "/collectie" },
  title: "Collectie | HOODFASH",
  description:
    "De volledige HOODFASH collectie. Premium streetwear van Dior, Gucci, Moncler, Louis Vuitton en meer. 4 Halen = 3 Betalen.",
};

export default async function CollectiePage() {
  const { products } = await getCatalogue();

  return (
    <main>
      <CollectionHero
        title="Alle producten"
        count={products.length}
        image="https://wp.hoodfash.com/wp-content/uploads/2026/10/WhatsApp-Image-2026-10-06-at-11.56.19.jpeg"
        description="De volledige collectie, jassen, schoenen, trainingspakken en accessoires van de merken die ertoe doen."
      />

      <nav
        aria-label="Categorieën"
        className="border-b border-line bg-bone py-6"
      >
        <div
          className="mx-auto w-full max-w-[1600px] overflow-x-auto hide-scrollbar"
          style={{ paddingInline: "var(--gut)" }}
        >
          <ul className="flex w-max items-center gap-2">
            {categoryTiles.map((tile) => (
              <li key={tile.slug}>
                <Link
                  href={`/collectie/${tile.slug}`}
                  className="block whitespace-nowrap border border-line-strong px-4 py-2.5 text-[10.5px] uppercase tracking-[0.22em] transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-ink-invert"
                >
                  {tile.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <CollectionView products={products} title="Alle producten" />
      </Suspense>
    </main>
  );
}
