import { hasBlobStore, readStockAlerts, type StockAlert } from "@/lib/stockAlerts";
import { hasMailer, mailerName } from "@/lib/mail";
import { Card, Notice, PageHead } from "../../ui";
import { NotifyButton } from "./NotifyButton";
import { TestMail } from "./TestMail";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(iso: string) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? iso : dateFormat.format(parsed);
}

interface Group {
  productId: number;
  productName: string;
  productSlug: string;
  alerts: StockAlert[];
  waiting: number;
}

/** One block per product, newest request first. */
function groupByProduct(alerts: StockAlert[]): Group[] {
  const map = new Map<number, Group>();
  for (const alert of alerts) {
    let group = map.get(alert.productId);
    if (!group) {
      group = {
        productId: alert.productId,
        productName: alert.productName,
        productSlug: alert.productSlug,
        alerts: [],
        waiting: 0,
      };
      map.set(alert.productId, group);
    }
    group.alerts.push(alert);
    if (!alert.notifiedAt) group.waiting += 1;
  }
  return [...map.values()].sort((a, b) => b.waiting - a.waiting);
}

export default async function VoorraadmeldingenPage() {
  const alerts = hasBlobStore() ? await readStockAlerts() : [];
  const groups = groupByProduct(alerts);
  const waiting = alerts.filter((a) => !a.notifiedAt).length;

  return (
    <>
      <PageHead
        title="Voorraadmeldingen"
        intro="Klanten die een mail willen zodra een uitverkochte maat terug is. Zet het artikel weer op voorraad en stuur de update met één knop."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice>
            Geen Blob-opslag gekoppeld, dus aanmeldingen worden niet bewaard.
            Zet BLOB_READ_WRITE_TOKEN in de omgeving.
          </Notice>
        </div>
      )}

      {hasBlobStore() && !hasMailer() && (
        <div className="mb-6">
          <Notice>
            Aanmeldingen worden bewaard, maar er kan nog geen mail uit. Zet
            BREVO_API_KEY (of SMTP2GO_API_KEY) en MAIL_FROM in de omgeving.
            Tot die tijd kun je iedereen handmatig mailen via de adressen
            hieronder.
          </Notice>
        </div>
      )}

      <div className="mb-5">
        <Card title="Mail" description="Controleer de verzending">
          <TestMail provider={mailerName()} />
        </Card>
      </div>

      <div className="flex flex-col gap-5">
        <Card
          title={`${waiting} wacht${waiting === 1 ? "" : "en"} op bericht`}
          description={`${alerts.length} aanmelding${alerts.length === 1 ? "" : "en"} in totaal`}
        >
          {alerts.length === 0 && (
            <p className="text-[14px] text-ink-soft">Nog geen aanmeldingen.</p>
          )}
        </Card>

        {groups.map((group) => (
          <Card
            key={group.productId}
            title={group.productName}
            description={`${group.waiting} wachtend · ${group.alerts.length} totaal`}
            footer={
              <NotifyButton
                productId={group.productId}
                waiting={group.waiting}
              />
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-2.5 pr-4 font-medium">Naam</th>
                    <th className="py-2.5 pr-4 font-medium">E-mail</th>
                    <th className="py-2.5 pr-4 font-medium">Telefoon</th>
                    <th className="py-2.5 pr-4 font-medium">Maat</th>
                    <th className="py-2.5 pr-4 font-medium">Aangemeld</th>
                    <th className="py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {group.alerts.map((alert) => (
                    <tr
                      key={`${alert.email}-${alert.size ?? ""}-${alert.createdAt}`}
                      className="border-b border-line last:border-0"
                    >
                      <td className="py-2.5 pr-4">{alert.name}</td>
                      <td className="py-2.5 pr-4">
                        <a
                          href={`mailto:${alert.email}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {alert.email}
                        </a>
                      </td>
                      <td className="py-2.5 pr-4 text-ink-soft">
                        {alert.phone ?? "—"}
                      </td>
                      <td className="tabular py-2.5 pr-4">{alert.size ?? "—"}</td>
                      <td className="py-2.5 pr-4 text-ink-soft">
                        {formatDate(alert.createdAt)}
                      </td>
                      <td className="py-2.5">
                        {alert.notifiedAt ? (
                          <span className="text-ink-muted">
                            Gemaild {formatDate(alert.notifiedAt)}
                          </span>
                        ) : (
                          <span className="text-forest">Wacht</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
