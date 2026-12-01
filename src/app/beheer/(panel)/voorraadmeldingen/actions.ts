"use server";

import { revalidatePath } from "next/cache";
import { readStockAlerts, saveStockAlerts } from "@/lib/stockAlerts";
import { hasMailer, sendBackInStockMail } from "@/lib/mail";

export interface NotifyResult {
  ok: boolean;
  message: string;
}

/**
 * Mails everyone still waiting for one product that it is back, and marks
 * them off so nobody is mailed twice.
 */
export async function notifyProduct(
  _prev: NotifyResult | null,
  formData: FormData
): Promise<NotifyResult> {
  const productId = Number(formData.get("productId"));
  if (!Number.isFinite(productId)) {
    return { ok: false, message: "Onbekend product." };
  }

  if (!hasMailer()) {
    return {
      ok: false,
      message:
        "Geen mailsleutel ingesteld. Zet RESEND_API_KEY en MAIL_FROM in de omgeving.",
    };
  }

  const all = await readStockAlerts();
  const waiting = all.filter((a) => a.productId === productId && !a.notifiedAt);

  if (waiting.length === 0) {
    return { ok: false, message: "Niemand staat meer op de lijst." };
  }

  const now = new Date().toISOString();
  const sent = new Set<string>();
  let failed = 0;

  for (const alert of waiting) {
    const result = await sendBackInStockMail(alert);
    if (result.sent) sent.add(`${alert.email}|${alert.size ?? ""}`);
    else failed += 1;
  }

  if (sent.size > 0) {
    await saveStockAlerts(
      all.map((a) =>
        a.productId === productId &&
        !a.notifiedAt &&
        sent.has(`${a.email}|${a.size ?? ""}`)
          ? { ...a, notifiedAt: now }
          : a
      )
    );
    revalidatePath("/beheer/voorraadmeldingen");
  }

  return {
    ok: failed === 0,
    message:
      failed === 0
        ? `${sent.size} mail${sent.size === 1 ? "" : "s"} verstuurd.`
        : `${sent.size} verstuurd, ${failed} mislukt.`,
  };
}
