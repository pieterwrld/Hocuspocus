import { getContent, hasBlobStore } from "@/lib/content";
import { getCatalogue } from "@/lib/catalogue";
import { WOO_SITE } from "@/lib/woo";
import { canWriteToWoo } from "@/lib/wooAdmin";
import { groupedAdminCategories } from "@/lib/admin-categories";
import { Notice, PageHead } from "../../ui";
import { ProductManager, type ProductRow } from "./ProductManager";

export const dynamic = "force-dynamic";

/** The same slugify the collection pages use, so the filters agree. */
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The nav's top-level entries stand for a bundle of categories. */
const GROUP_SLUGS: Record<string, string[]> = {
  mannen: [
    "schoenen-heren", "winterjassen", "high-end-shirts", "t-shirts",
    "voetbalshirts", "tussenjassen", "trainingspakken", "truien-hoodies",
    "truien", "hoodies", "jeans", "zomerjassen", "bodywarmers",
    "slippers-sandalen", "heren-tassen",
  ],
  dames: ["winterjassen-dames", "sieraden", "schoenen-dames", "dames-tassen"],
  accessoires: [
    "petten", "zonnebrillen", "heren-tassen", "horloges", "riemen",
    "wallets", "parfums", "mutsen", "exclusief",
  ],
};

export default async function ProductenPage() {
  const [content, { products, live }] = await Promise.all([
    getContent(),
    getCatalogue(),
  ]);

  const rows: ProductRow[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    price: p.salePrice ?? p.regularPrice,
    regularPrice: p.regularPrice,
    onSale: p.salePrice !== null,
    inStock: p.inStock,
    image: p.image || null,
    categories: p.categories.join(", "),
    // Both the plain slugs and the groups they roll up into, so one
    // filter serves "Winterjassen" and "Mannen" alike.
    categorySlugs: (() => {
      const own = p.categories.map(slugify);
      const groups = Object.entries(GROUP_SLUGS)
        .filter(([, slugs]) => own.some((s) => slugs.includes(s)))
        .map(([group]) => group);
      return [...new Set([...own, ...groups])];
    })(),
    adminUrl: `${WOO_SITE}/wp-admin/post.php?post=${p.id}&action=edit`,
  }));

  return (
    <>
      <PageHead
        title="Producten"
        intro="De volledige catalogus uit WooCommerce. Kies links een categorie en zet de producten in de volgorde die je daar wil; prijzen en voorraad pas je hier aan en die gaan rechtstreeks naar WooCommerce."
      />

      <div className="mb-6 flex flex-col gap-3">
        {!hasBlobStore() && (
          <Notice tone="warn">
            Zonder gekoppelde opslag worden volgorde en zichtbaarheid niet
            bewaard.
          </Notice>
        )}
        {!canWriteToWoo() && (
          <Notice tone="warn">
            Geen schrijfsleutel voor WooCommerce. Je kunt hier wel sorteren en
            verbergen, maar prijzen en voorraad niet aanpassen.
          </Notice>
        )}
        {!live && (
          <Notice tone="warn">
            De live winkel gaf niets terug; dit is de meegeleverde lijst.
            Wijzigingen aan prijzen werken nu niet.
          </Notice>
        )}
      </div>

      {rows.length === 0 ? (
        <Notice tone="warn">
          Geen producten geladen. Controleer of de winkel bereikbaar is vanaf
          deze omgeving. De site zelf blijft gewoon werken.
        </Notice>
      ) : (
        <ProductManager
          rows={rows}
          groups={groupedAdminCategories()}
          savedOrder={content.productOrder}
          categoryOrder={content.categoryOrder ?? {}}
          overrides={content.productOverrides}
          charts={content.sizeCharts}
          canWrite={canWriteToWoo()}
        />
      )}
    </>
  );
}
