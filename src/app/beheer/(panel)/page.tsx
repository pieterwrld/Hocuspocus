import Link from "next/link";
import { getContent, hasBlobStore } from "@/lib/content";
import { getCategories, measureShop, WOO_SITE } from "@/lib/woo";
import { getCatalogue } from "@/lib/catalogue";
import { Card, Notice, PageHead, Status } from "../ui";
import { RefreshButton } from "./RefreshButton";

export const dynamic = "force-dynamic";

const SECTIONS = [
  {
    href: "/beheer/teksten",
    title: "Teksten",
    body: "Pas de koppen, tussenzinnen en voordelen op de site aan.",
  },
  {
    href: "/beheer/media",
    title: "Foto's",
    body: "Vervang de beelden in de hero, de banners en de verhaalblokken.",
  },
  {
    href: "/beheer/producten",
    title: "Producten",
    body: "Bepaal de volgorde, verberg artikelen en koppel een maattabel.",
  },
  {
    href: "/beheer/maattabellen",
    title: "Maattabellen",
    body: "Beheer de tabellen en koppel ze aan categorieën.",
  },
];

function formatSaved(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime()) || date.getTime() === 0) {
    return "nog niets opgeslagen";
  }
  return new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function BeheerDashboard() {
  const blobReady = hasBlobStore();

  const [content, categories, pulse, catalogue] = await Promise.all([
    getContent(),
    getCategories().catch(() => []),
    measureShop(),
    getCatalogue(),
  ]);

  /**
   * Which catalogue the site is actually serving.
   *
   * This failed silently for weeks. When the shop could not be read the
   * site fell back to a bundled list of sample products — a hundred
   * items that are not in this shop — and nothing anywhere said so, so
   * it was found by a customer tapping one and getting "page not found".
   * It is on the dashboard now because it is the one fault that looks
   * completely normal from the outside.
   */
  const stock =
    catalogue.source === "live"
      ? { ok: true, label: `Catalogus live · ${catalogue.products.length} producten`, hint: "" }
      : catalogue.source === "snapshot"
        ? {
            ok: false,
            label: `Catalogus uit bewaarde kopie · ${catalogue.products.length} producten`,
            hint: "De winkel kon niet volledig gelezen worden, dus de site toont de laatste goede kopie. Dit is echte voorraad, maar prijzen en maten kunnen verouderd zijn.",
          }
        : {
            ok: false,
            label: "Catalogus uit voorbeeldlijst",
            hint: "Let op: dit zijn geen producten uit jouw winkel. De site kon de winkel niet lezen en heeft ook geen bewaarde kopie. Klanten zien nu artikelen die niet bestaan.",
          };

  /**
   * What the number means, in words rather than a colour alone.
   *
   * The thresholds come from this shop's own measurements: at rest it
   * answers in roughly six tenths of a second, and the afternoon a
   * background job was hammering the database it sat between five and
   * seventeen seconds. Anything past two seconds is worth a look;
   * past four, something is running.
   */
  const pace = !pulse.ok
    ? { ok: false, label: "Winkel antwoordt niet", hint: "De winkel gaf geen antwoord. Je site blijft wel werken op de laatst bewaarde catalogus." }
    : pulse.ms < 1500
      ? { ok: true, label: "Winkel reageert snel", hint: "Dit is hoe het hoort." }
      : pulse.ms < 4000
        ? { ok: false, label: "Winkel reageert traag", hint: "Merkbaar trager dan normaal. Vaak draait er iets op de achtergrond." }
        : { ok: false, label: "Winkel is overbelast", hint: "Kijk of er een bulkbewerking loopt: foto's opnieuw aanmaken, een import, een plugin die alles doorloopt." };

  const shopReachable = categories.length > 0;
  const liveProducts = categories.reduce((max, c) => Math.max(max, c.count), 0);

  return (
    <>
      <PageHead
        title="Overzicht"
        intro="Vanaf hier beheer je de teksten, foto's, volgorde per categorie en maattabellen, en voeg je nieuwe producten toe. Prijzen en voorraad pas je bij Producten aan; die gaan rechtstreeks naar WooCommerce."
      />

      <div className="mb-6 border border-line bg-ivory px-5 py-4">
        <p className="font-condensed mb-1 text-[13px] font-bold uppercase tracking-[0.14em]">
          Iets aangepast in WordPress?
        </p>
        <p className="mb-3.5 max-w-[62ch] text-[13px] leading-relaxed text-ink-soft">
          Normaal meldt WooCommerce een wijziging zelf en staat hij binnen een
          paar tellen op de site. Zie je hem niet — bij een vervangen foto
          gebeurt dat weleens, want het product zelf veranderde niet — druk dan
          hier.
        </p>
        <RefreshButton />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Verbindingen">
          <div className="flex flex-col gap-3">
            <Status ok={blobReady}>
              {blobReady
                ? "Opslag gekoppeld"
                : "Geen opslag gekoppeld, wijzigingen kunnen niet bewaard worden"}
            </Status>
            <Status ok={pace.ok}>
              <span>
                {pace.label} ·{" "}
                <span className="tabular font-medium">
                  {pulse.ok ? `${(pulse.ms / 1000).toFixed(2)} s` : "—"}
                </span>
              </span>
            </Status>

            <Status ok={stock.ok}>{stock.label}</Status>
            {stock.hint && (
              <p className="border-l-2 border-clay pl-3 text-[13px] leading-relaxed text-ink-soft">
                {stock.hint}
              </p>
            )}

            <Status ok={shopReachable}>
              {shopReachable
                ? "Live winkel bereikbaar"
                : "Live winkel nu niet bereikbaar"}
            </Status>
            {!pace.ok && (
              <p className="border-l-2 border-clay pl-3 text-[13px] leading-relaxed text-ink-soft">
                {pace.hint}
              </p>
            )}

            <p className="pt-1 text-[13px] text-ink-soft">
              Laatst opgeslagen: {formatSaved(content.updatedAt)}
            </p>
          </div>
        </Card>

        <Card title="Live catalogus">
          <dl className="flex flex-col gap-3 text-[14px]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Categorieën</dt>
              <dd className="tabular font-medium">{categories.length || "?"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Grootste categorie</dt>
              <dd className="tabular font-medium">{liveProducts || "?"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Verborgen artikelen</dt>
              <dd className="tabular font-medium">
                {
                  Object.values(content.productOverrides).filter((o) => o.hidden)
                    .length
                }
              </dd>
            </div>
          </dl>
          <a
            href={`${WOO_SITE}/wp-admin/edit.php?post_type=product`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-[12px] uppercase tracking-[0.16em] text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            Open WooCommerce
          </a>
        </Card>

        <Card title="Eigen inhoud">
          <dl className="flex flex-col gap-3 text-[14px]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Aangepaste teksten</dt>
              <dd className="tabular font-medium">
                {Object.keys(content.texts).length}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Vervangen foto&apos;s</dt>
              <dd className="tabular font-medium">
                {Object.keys(content.images).length}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Maattabellen</dt>
              <dd className="tabular font-medium">{content.sizeCharts.length}</dd>
            </div>
          </dl>
        </Card>
      </div>

      {!blobReady && (
        <div className="mt-6">
          <Notice tone="warn">
            De Blob-opslag is nog niet gekoppeld aan deze omgeving. Je kunt wel
            rondkijken, maar opslaan lukt pas als BLOB_READ_WRITE_TOKEN is
            ingesteld. Op Vercel gebeurt dat vanzelf zodra de Blob-store aan het
            project hangt.
          </Notice>
        </div>
      )}

      {!shopReachable && (
        <div className="mt-4">
          <Notice tone="warn">
            De Store API van de live winkel antwoordde niet. De site valt dan
            terug op de ingebouwde voorbeeldcatalogus, dus er gaat niets stuk.
            Dit kan ook gebeuren vanaf een netwerk dat hoodfash.com blokkeert.
          </Notice>
        </div>
      )}

      <div className="mt-8 grid gap-px bg-[color:var(--color-line)] md:grid-cols-2">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group bg-ivory p-6 transition-colors hover:bg-sand/60"
          >
            <h2 className="text-[12px] uppercase tracking-[0.2em] group-hover:text-forest">
              {section.title}
            </h2>
            <p className="mt-2 text-[14px] text-ink-soft">{section.body}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
