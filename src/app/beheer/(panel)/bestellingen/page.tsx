import type { Metadata } from "next";
import { PageHead, Notice } from "@/app/beheer/ui";
import { canWriteToWoo } from "@/lib/wooAdmin";
import { OrdersView } from "./OrdersView";

export const metadata: Metadata = { title: "Bestellingen" };
export const dynamic = "force-dynamic";

/** Where the orders start, as asked: the whole of November onwards. */
const FROM = "2026-11-01T00:00:00";

export default async function BestellingenPage() {
  if (!canWriteToWoo()) {
    return (
      <>
        <PageHead title="Bestellingen" />
        <Notice tone="warn">
          Er staat geen schrijfsleutel ingesteld, dus bestellingen kunnen niet
          worden opgehaald.
        </Notice>
      </>
    );
  }

  return (
    <>
      <PageHead
        title="Bestellingen"
        intro="Alles vanaf 1 november, rechtstreeks uit WooCommerce. Statussen, betaallogs en notities zijn hier te lezen en aan te passen."
      />
      <OrdersView from={FROM} />
    </>
  );
}
