import { checkCartMath } from "@/lib/selftest";
import { getCatalogue } from "@/lib/catalogue";
import { canWriteToWoo, listRecentOrders, readStockPicture } from "@/lib/wooAdmin";
import { Notice, PageHead } from "../../ui";

export const dynamic = "force-dynamic";

const euro = (value: number | string, currency = "EUR") =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency }).format(
    Number(value) || 0
  );

const moment = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat("nl-NL", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso))
    : "—";

const STATUS_LABEL: Record<string, string> = {
  pending: "Wacht op betaling",
  "on-hold": "In afwachting",
  processing: "Betaald",
  completed: "Verzonden",
  cancelled: "Geannuleerd",
  refunded: "Terugbetaald",
  failed: "Mislukt",
};

/**
 * Two questions a shopkeeper actually has during a switchover, answered
 * with the shop's own numbers rather than with reassurance.
 *
 * The first is whether the cart tells the truth. The 4=3 discount is
 * worked out in the browser; WooCommerce decides the real one. If they
 * disagree, a customer is shown one price in the cart and charged
 * another at the till. This builds a real four-item basket on the shop
 * and puts the two side by side.
 *
 * The second is where orders are coming from. `created_via` is the only
 * way to tell an order placed on this site from one placed on the old
 * WordPress checkout.
 */
export default async function ControlePage() {
  const [catalogue, check, orders, stock] = await Promise.all([
    getCatalogue(),
    checkCartMath().catch((error) => ({
      ok: false as const,
      error: String(error).slice(0, 200),
      items: [],
      ourSubtotal: 0,
      shopSubtotal: 0,
      ourDealDiscount: 0,
      shopDiscount: 0,
      shopShipping: 0,
      shopTotal: 0,
      agrees: false,
    })),
    listRecentOrders(15),
    readStockPicture(100),
  ]);

  const rows = orders.data ?? [];
  const viaUs = rows.filter((o) => o.createdVia === "store-api").length;

  return (
    <>
      <PageHead
        title="Controle"
        intro="Een echte winkelwagen op de winkel, en de laatste bestellingen. Alles hier komt rechtstreeks uit WooCommerce; er wordt niets besteld."
      />

      {/* ---- Is the whole catalogue here? ---- */}
      <section className="mb-8 border border-line bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
              Staat de hele catalogus erop?
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Wat wij geladen hebben, naast wat WooCommerce zegt te hebben.
            </p>
          </div>
          <span
            className={`flex h-8 items-center px-3 text-[11px] uppercase tracking-[0.14em] ${
              catalogue.complete &&
              catalogue.products.length >= catalogue.reportedTotal
                ? "bg-forest/10 text-forest"
                : "bg-clay/10 text-clay"
            }`}
          >
            {catalogue.complete &&
            catalogue.products.length >= catalogue.reportedTotal
              ? "Compleet"
              : "Onvolledig"}
          </span>
        </div>

        <div className="px-5 py-5">
          <dl className="flex flex-wrap gap-x-10 gap-y-3 text-[13px]">
            <div>
              <dt className="text-ink-muted">Op de site</dt>
              <dd className="tabular text-[20px] font-bold">
                {catalogue.products.length}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">WooCommerce meldt</dt>
              <dd className="tabular text-[20px] font-bold">
                {catalogue.reportedTotal || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Bron</dt>
              <dd className="text-[20px]">
                {catalogue.live ? "Live winkel" : "Noodlijst"}
              </dd>
            </div>
          </dl>

          <p className="mt-4 max-w-[70ch] text-[12.5px] leading-relaxed text-ink-muted">
            WooCommerce verbergt niet-voorradige artikelen uit de catalogus, dus
            dit aantal telt wat op voorraad is. Wil je uitverkochte producten
            tóch tonen, dan is dat één instelling in WooCommerce; de
            productpagina kan er al mee omgaan.
          </p>

          {!catalogue.complete && catalogue.live && (
            <p className="mt-3 border-l-2 border-clay bg-clay/5 px-3 py-2.5 text-[13px] leading-relaxed">
              Een deel van de catalogus kon niet worden opgehaald. Druk op
              &quot;Winkel opnieuw uitlezen&quot; in het overzicht; blijft dit
              staan, dan is de winkel traag of tijdelijk onbereikbaar.
            </p>
          )}
        </div>
      </section>

      {!canWriteToWoo() && (
        <div className="mb-6">
          <Notice tone="warn">
            Geen schrijfsleutel voor WooCommerce, dus de bestellingen blijven
            leeg.
          </Notice>
        </div>
      )}

      {/* ---- Does the cart tell the truth? ---- */}
      <section className="mb-8 border border-line bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
              Klopt de winkelwagen met de winkel?
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Vier artikelen in een echte winkelwagen, en wat WooCommerce
              ervan maakt.
            </p>
          </div>
          {check.ok && (
            <span
              className={`flex h-8 items-center px-3 text-[11px] uppercase tracking-[0.14em] ${
                check.agrees
                  ? "bg-forest/10 text-forest"
                  : "bg-clay/10 text-clay"
              }`}
            >
              {check.agrees ? "Komt overeen" : "Wijkt af"}
            </span>
          )}
        </div>

        {!check.ok ? (
          <p className="px-5 py-5 text-[14px] text-ink-soft">
            {check.error ?? "De controle kon niet worden uitgevoerd."}
          </p>
        ) : (
          <div className="px-5 py-5">
            <ul className="mb-5 flex flex-col gap-1">
              {check.items.map((item, i) => (
                <li
                  key={`${item.name}-${i}`}
                  className="flex justify-between gap-4 text-[13px]"
                >
                  <span className="min-w-0 truncate text-ink-soft">
                    {item.name}
                  </span>
                  <span className="tabular shrink-0">{euro(item.price)}</span>
                </li>
              ))}
            </ul>

            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  <th className="pb-2 font-normal">Post</th>
                  <th className="pb-2 text-right font-normal">Onze site</th>
                  <th className="pb-2 text-right font-normal">WooCommerce</th>
                </tr>
              </thead>
              <tbody>
                <Row
                  label="Subtotaal"
                  ours={euro(check.ourSubtotal)}
                  shop={euro(check.shopSubtotal)}
                  same={
                    Math.round(check.ourSubtotal * 100) ===
                    Math.round(check.shopSubtotal * 100)
                  }
                />
                <Row
                  label="Korting 4 = 3"
                  ours={euro(check.ourDealDiscount)}
                  shop={euro(check.shopDiscount)}
                  same={
                    Math.round(check.ourDealDiscount * 100) ===
                    Math.round(check.shopDiscount * 100)
                  }
                />
                <Row label="Verzending" ours="—" shop={euro(check.shopShipping)} same />
                <Row label="Totaal" ours="—" shop={euro(check.shopTotal)} same />
              </tbody>
            </table>

            {!check.agrees && (
              <p className="mt-4 border-l-2 border-clay bg-clay/5 px-3 py-2.5 text-[13px] leading-relaxed">
                De winkelwagen op de site rekent anders dan de winkel. Een
                klant ziet dan in de wagen een ander bedrag dan bij het
                afrekenen. Laat dit nakijken voor je er reclame mee maakt.
              </p>
            )}
          </div>
        )}
      </section>

      {/* ---- How is stock kept, and does it come off when sold? ---- */}
      <section className="mb-8 border border-line bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
              Gaat voorraad er vanzelf af?
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Hoe WooCommerce de voorraad van je producten bijhoudt.
            </p>
          </div>
          {stock.data && (
            <span
              className={`flex h-8 items-center px-3 text-[11px] uppercase tracking-[0.14em] ${
                stock.data.anyManaged
                  ? "bg-forest/10 text-forest"
                  : "bg-camel/15 text-ink"
              }`}
            >
              {stock.data.anyManaged ? "Automatisch" : "Met de hand"}
            </span>
          )}
        </div>

        {!stock.data ? (
          <p className="px-5 py-5 text-[14px] text-clay">
            {stock.error ?? "Kon de voorraadinstelling niet lezen."}
          </p>
        ) : (
          <div className="px-5 py-5">
            <dl className="mb-5 flex flex-wrap gap-x-10 gap-y-3 text-[13px]">
              <div>
                <dt className="text-ink-muted">Met aantallen</dt>
                <dd className="tabular text-[20px] font-bold">
                  {stock.data.managed}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Alleen in/uit voorraad</dt>
                <dd className="tabular text-[20px] font-bold">
                  {stock.data.unmanaged}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Uitverkocht</dt>
                <dd className="tabular text-[20px] font-bold">
                  {stock.data.outOfStock}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Bekeken</dt>
                <dd className="tabular text-[20px] font-bold">
                  {stock.data.sampled}
                </dd>
              </div>
            </dl>

            <p className="max-w-[72ch] border-l-2 border-line-strong pl-4 text-[13.5px] leading-relaxed text-ink-soft">
              {stock.data.anyManaged ? (
                <>
                  WooCommerce telt bij deze producten echte aantallen. Bij elke
                  betaalde bestelling gaat het verkochte aantal er automatisch
                  af, en op nul springt het product vanzelf op uitverkocht.
                  Onze checkout plaatst de bestelling via dezelfde weg als de
                  WordPress-kassa, dus dat werkt precies zoals het altijd
                  werkte.
                </>
              ) : (
                <>
                  Deze winkel houdt <strong>geen aantallen</strong> bij: een
                  product is in of uit voorraad, zonder getal erachter. Er gaat
                  dus niets vanzelf af als er iets verkocht wordt — dat was
                  vóór de overzetting ook zo, want het is een instelling in
                  WooCommerce en niet iets van deze site. Je zet een product
                  uitverkocht bij Producten, of in WordPress zelf.
                </>
              )}
            </p>

            <table className="mt-5 w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  <th className="pb-2 font-normal">Voorbeeld</th>
                  <th className="pb-2 font-normal">Telt aantallen</th>
                  <th className="pb-2 text-right font-normal">Aantal</th>
                  <th className="pb-2 text-right font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {stock.data.examples.map((item, i) => (
                  <tr
                    key={`${item.name}-${i}`}
                    className="border-b border-line last:border-b-0"
                  >
                    <td className="min-w-0 truncate py-2.5">{item.name}</td>
                    <td className="py-2.5 text-ink-soft">
                      {item.manageStock ? "Ja" : "Nee"}
                    </td>
                    <td className="tabular py-2.5 text-right">
                      {item.quantity ?? "—"}
                    </td>
                    <td
                      className={`py-2.5 text-right ${
                        item.status === "instock" ? "text-forest" : "text-clay"
                      }`}
                    >
                      {item.status === "instock" ? "Op voorraad" : "Uitverkocht"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---- Where are orders coming from? ---- */}
      <section className="border border-line bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
              Laatste bestellingen
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              {rows.length > 0
                ? `${viaUs} van de ${rows.length} kwamen via deze site.`
                : "Nog niets opgehaald."}
            </p>
          </div>
        </div>

        {orders.error ? (
          <p className="px-5 py-5 text-[14px] text-clay">{orders.error}</p>
        ) : rows.length === 0 ? (
          <p className="px-5 py-8 text-center text-[14px] text-ink-soft">
            Nog geen bestellingen.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  <th className="px-5 py-2.5 font-normal">Nr.</th>
                  <th className="px-3 py-2.5 font-normal">Wanneer</th>
                  <th className="px-3 py-2.5 font-normal">Status</th>
                  <th className="px-3 py-2.5 font-normal">Via</th>
                  <th className="px-3 py-2.5 font-normal">Betaalwijze</th>
                  <th className="px-5 py-2.5 text-right font-normal">Bedrag</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id} className="border-b border-line last:border-b-0">
                    <td className="tabular px-5 py-2.5">#{order.number}</td>
                    <td className="px-3 py-2.5 text-ink-soft">
                      {moment(order.createdAt)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={
                          ["processing", "completed"].includes(order.status)
                            ? "text-forest"
                            : ["failed", "cancelled"].includes(order.status)
                              ? "text-clay"
                              : "text-ink-soft"
                        }
                      >
                        {STATUS_LABEL[order.status] ?? order.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-[11px] uppercase tracking-[0.1em] ${
                          order.createdVia === "store-api"
                            ? "text-forest"
                            : "text-ink-muted"
                        }`}
                      >
                        {order.createdVia === "store-api"
                          ? "Deze site"
                          : order.createdVia === "checkout"
                            ? "WordPress"
                            : order.createdVia || "—"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-ink-soft">
                      {order.paymentTitle || "—"}
                    </td>
                    <td className="tabular px-5 py-2.5 text-right">
                      {euro(order.total, order.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Row({
  label,
  ours,
  shop,
  same,
}: {
  label: string;
  ours: string;
  shop: string;
  same: boolean;
}) {
  return (
    <tr className="border-b border-line last:border-b-0">
      <td className="py-2.5">{label}</td>
      <td className="tabular py-2.5 text-right text-ink-soft">{ours}</td>
      <td
        className={`tabular py-2.5 text-right ${same ? "" : "font-semibold text-clay"}`}
      >
        {shop}
      </td>
    </tr>
  );
}
