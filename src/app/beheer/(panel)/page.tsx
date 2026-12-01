import Link from "next/link";
import { getContent, hasBlobStore } from "@/lib/content";
import { getCategories, WOO_SITE } from "@/lib/woo";
import { Card, Notice, PageHead, Status } from "../ui";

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

  const [content, categories] = await Promise.all([
    getContent(),
    getCategories().catch(() => []),
  ]);

  const shopReachable = categories.length > 0;
  const liveProducts = categories.reduce((max, c) => Math.max(max, c.count), 0);

  return (
    <>
      <PageHead
        title="Overzicht"
        intro="Vanaf hier beheer je de teksten, foto's, productvolgorde en maattabellen van de nieuwe site. Prijzen en voorraad blijven uit WooCommerce komen."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Verbindingen">
          <div className="flex flex-col gap-3">
            <Status ok={blobReady}>
              {blobReady
                ? "Opslag gekoppeld"
                : "Geen opslag gekoppeld, wijzigingen kunnen niet bewaard worden"}
            </Status>
            <Status ok={shopReachable}>
              {shopReachable
                ? "Live winkel bereikbaar"
                : "Live winkel nu niet bereikbaar"}
            </Status>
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
