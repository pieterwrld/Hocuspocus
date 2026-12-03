import { hasOpenAI } from "@/lib/openai";
import { canWriteToWoo, listCategories } from "@/lib/wooAdmin";
import { hasBlobStore } from "@/lib/content";
import { Notice, PageHead } from "../../ui";
import { AiUploader, type WooCategoryOption } from "./AiUploader";

export const dynamic = "force-dynamic";

export default async function NieuwProductPage() {
  const categories = await listCategories();
  const options: WooCategoryOption[] = (categories.data ?? [])
    .filter((c) => c.name.toLowerCase() !== "uncategorized")
    .map((c) => ({ id: c.id, name: c.name, count: c.count }));

  return (
    <>
      <PageHead
        title="Nieuw product"
        intro="Upload de foto's, laat de AI lezen wat erop staat, controleer de velden en zet het product in WooCommerce. Alles wat hier gebeurt, gebeurt in de echte winkel."
      />

      <div className="mb-6 flex flex-col gap-3">
        {!hasBlobStore() && (
          <Notice tone="warn">
            Geen Blob-opslag gekoppeld. Foto&apos;s uploaden werkt nu niet.
          </Notice>
        )}
        {!hasOpenAI() && (
          <Notice tone="warn">
            Er staat nog geen OPENAI_API_KEY in de omgevingsvariabelen van dit
            project. Je kunt het product wel met de hand invullen en plaatsen.
          </Notice>
        )}
        {!canWriteToWoo() && (
          <Notice tone="warn">
            Geen schrijfsleutel voor WooCommerce, dus plaatsen lukt niet.
          </Notice>
        )}
        {options.length === 0 && (
          <Notice tone="warn">
            Geen categorieën opgehaald uit WooCommerce. Controleer of de winkel
            bereikbaar is.
          </Notice>
        )}
      </div>

      <AiUploader
        categories={options}
        canPublish={canWriteToWoo()}
        hasKey={hasOpenAI()}
      />
    </>
  );
}
