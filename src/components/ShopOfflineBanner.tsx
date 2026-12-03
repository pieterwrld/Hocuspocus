import { getCatalogue } from "@/lib/catalogue";

/**
 * Says so when the shop cannot be reached.
 *
 * When WooCommerce is unreachable this site falls back to a small
 * bundled catalogue so the pages still render. That keeps the site up,
 * but it also means visitors are shown products that are not really
 * for sale, and a checkout that cannot possibly complete — which is a
 * worse experience than an honest sentence.
 *
 * So the sentence gets said. Nothing is hidden and nothing breaks; the
 * visitor simply knows before they spend time on it, and so does
 * anyone who opens the site to check on it.
 */
export async function ShopOfflineBanner() {
  const { live } = await getCatalogue();
  if (live) return null;

  return (
    <div
      role="status"
      className="w-full border-b border-clay/40 bg-clay/10 px-4 py-2.5 text-center"
    >
      <p className="mx-auto max-w-[70ch] text-[13px] leading-relaxed text-ink">
        <strong className="font-semibold">
          Onze winkel is even niet bereikbaar.
        </strong>{" "}
        Je kunt rondkijken, maar bestellen lukt nu niet en de getoonde
        artikelen zijn mogelijk niet actueel. We zijn er zo weer.
      </p>
    </div>
  );
}
