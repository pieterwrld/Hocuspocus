import type { Metadata } from "next";
import { PageHead, Notice } from "@/app/beheer/ui";
import { canWriteToWoo, listCategories } from "@/lib/wooAdmin";
import { ShopEditor } from "./ShopEditor";

export const metadata: Metadata = { title: "Winkel" };
export const dynamic = "force-dynamic";

/**
 * Editing the shop without opening WordPress.
 *
 * Everything here reads and writes through WooCommerce's own REST API,
 * the same one wp-admin uses to save a product. There is no second copy
 * of the catalogue: the shop holds the only one, this is a faster pair
 * of hands on it. A save is live the moment it returns, and the
 * storefront's cache is dropped with it.
 *
 * The search deliberately asks the shop rather than the cached
 * catalogue. The catalogue only carries what a customer may see — in
 * stock and published — and the products that most need editing are
 * exactly the ones it leaves out: the sold-out one about to be
 * restocked, and the draft nobody finished.
 */
export default async function WinkelPage() {
  if (!canWriteToWoo()) {
    return (
      <>
        <PageHead title="Winkel" />
        <Notice tone="warn">
          Er staat geen schrijfsleutel ingesteld. Zet WOO_CONSUMER_KEY en
          WOO_CONSUMER_SECRET in de omgevingsvariabelen, dan kan dit scherm in
          WooCommerce schrijven.
        </Notice>
      </>
    );
  }

  const categories = await listCategories();

  return (
    <>
      <PageHead
        title="Winkel"
        intro="Zoek elk product in je winkel, ook uitverkochte en concepten, en pas het hier aan. Wat je opslaat staat meteen in WooCommerce en op hoodfash.com."
      />
      <ShopEditor categories={categories.data ?? []} />
    </>
  );
}
