import { hasBlobStore, readStockAlerts } from "@/lib/stockAlerts";
import { Card, Notice, PageHead } from "../../ui";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(iso: string) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? iso : dateFormat.format(parsed);
}

export default async function VoorraadmeldingenPage() {
  const alerts = hasBlobStore() ? await readStockAlerts() : [];

  return (
    <>
      <PageHead
        title="Voorraadmeldingen"
        intro="Klanten die een mail willen zodra een uitverkocht artikel terug is. Nieuwste bovenaan."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice>
            Geen Blob-opslag gekoppeld, dus aanmeldingen worden niet bewaard.
            Zet BLOB_READ_WRITE_TOKEN in de omgeving.
          </Notice>
        </div>
      )}

      <Card title={`${alerts.length} aanmelding${alerts.length === 1 ? "" : "en"}`}>
        {alerts.length === 0 ? (
          <p className="text-[14px] text-ink-soft">
            Nog geen aanmeldingen.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-line">
                  <th className="py-2.5 pr-4 font-medium">E-mail</th>
                  <th className="py-2.5 pr-4 font-medium">Product</th>
                  <th className="py-2.5 pr-4 font-medium">Maat</th>
                  <th className="py-2.5 font-medium">Aangemeld</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr
                    key={`${alert.email}-${alert.productId}-${alert.size ?? ""}`}
                    className="border-b border-line last:border-0"
                  >
                    <td className="py-2.5 pr-4">
                      <a
                        href={`mailto:${alert.email}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {alert.email}
                      </a>
                    </td>
                    <td className="py-2.5 pr-4">
                      <a
                        href={`/product/${alert.productSlug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {alert.productName}
                      </a>
                    </td>
                    <td className="tabular py-2.5 pr-4">{alert.size ?? "—"}</td>
                    <td className="py-2.5 text-ink-soft">
                      {formatDate(alert.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
