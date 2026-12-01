import { getContent, hasBlobStore } from "@/lib/content";
import { getCategories } from "@/lib/woo";
import { Notice, PageHead } from "../../ui";
import { ChartEditor, type CategoryRow } from "./ChartEditor";

export const dynamic = "force-dynamic";

/** Fallback so the editor stays usable when the live shop is unreachable. */
const FALLBACK_CATEGORIES: CategoryRow[] = [
  { slug: "winterjassen", name: "Winterjassen", count: 0 },
  { slug: "tussenjassen", name: "Tussenjassen", count: 0 },
  { slug: "trainingspakken", name: "Trainingspakken", count: 0 },
  { slug: "truien-hoodies", name: "Truien en hoodies", count: 0 },
  { slug: "t-shirts", name: "T-shirts", count: 0 },
  { slug: "jeans", name: "Jeans", count: 0 },
  { slug: "schoenen-heren", name: "Schoenen heren", count: 0 },
  { slug: "schoenen-dames", name: "Schoenen dames", count: 0 },
];

export default async function MaattabellenPage() {
  const [content, live] = await Promise.all([
    getContent(),
    getCategories().catch(() => []),
  ]);

  const categories: CategoryRow[] = live.length
    ? live
        .filter((c) => c.count > 0)
        .map((c) => ({ slug: c.slug, name: c.name, count: c.count }))
    : FALLBACK_CATEGORIES;

  return (
    <>
      <PageHead
        title="Maattabellen"
        intro="Maak de tabellen die klanten op de productpagina te zien krijgen en bepaal welke categorie welke tabel gebruikt."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice tone="warn">
            Zonder gekoppelde opslag worden wijzigingen niet bewaard.
          </Notice>
        </div>
      )}

      {live.length === 0 && (
        <div className="mb-6">
          <Notice tone="warn">
            De categorieën uit de live winkel konden niet worden geladen, dus
            hieronder staat een vaste lijst. Koppelingen die je nu maakt blijven
            gewoon werken.
          </Notice>
        </div>
      )}

      <ChartEditor
        initialCharts={content.sizeCharts}
        initialMapping={content.categorySizeChart}
        categories={categories}
      />
    </>
  );
}
