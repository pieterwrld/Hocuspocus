import { getContent, hasBlobStore } from "@/lib/content";
import { listProducts, WOO_SITE } from "@/lib/woo";
import { Notice, PageHead } from "../../ui";
import { ProductManager, type ProductRow } from "./ProductManager";

export const dynamic = "force-dynamic";

export default async function ProductenPage() {
  const [content, products] = await Promise.all([
    getContent(),
    listProducts({ perPage: 100 }).catch(() => []),
  ]);

  const rows: ProductRow[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    price: p.price,
    regularPrice: p.regularPrice,
    onSale: p.onSale,
    inStock: p.inStock,
    image: p.images[0] ?? null,
    categories: p.categories.map((c) => c.name).join(", "),
    adminUrl: `${WOO_SITE}/wp-admin/post.php?post=${p.id}&action=edit`,
  }));

  return (
    <>
      <PageHead
        title="Producten"
        intro="Deze lijst komt rechtstreeks uit WooCommerce. Prijs, voorraad en naam beheer je daar; hier bepaal je alleen de volgorde, de zichtbaarheid en welke maattabel erbij hoort."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice tone="warn">
            Zonder gekoppelde opslag worden wijzigingen niet bewaard.
          </Notice>
        </div>
      )}

      {rows.length === 0 ? (
        <Notice tone="warn">
          De live winkel gaf geen producten terug. Controleer of hoodfash.com
          bereikbaar is vanaf deze omgeving. De site zelf blijft gewoon werken.
        </Notice>
      ) : (
        <>
          <div className="mb-4">
            <Notice>
              {rows.length} producten geladen. Prijzen en voorraad zijn hier
              alleen ter info en worden niet teruggeschreven naar WooCommerce.
            </Notice>
          </div>
          <ProductManager
            rows={rows}
            savedOrder={content.productOrder}
            overrides={content.productOverrides}
            charts={content.sizeCharts}
          />
        </>
      )}
    </>
  );
}
