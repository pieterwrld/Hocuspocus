import "server-only";

/**
 * Transactional mail over plain fetch, so the shop gains mail without a
 * dependency and without holding an SMTP connection open from a serverless
 * function — which is why every provider here is called over its REST API.
 *
 * Whichever key is configured wins, in this order: Brevo, SMTP2GO, Resend.
 * With none of them set every send is a quiet no-op and the surrounding
 * feature carries on, because the signup itself is already stored.
 */

type Provider = "brevo" | "smtp2go" | "resend";

function provider(): Provider | null {
  if (process.env.BREVO_API_KEY) return "brevo";
  if (process.env.SMTP2GO_API_KEY) return "smtp2go";
  if (process.env.RESEND_API_KEY) return "resend";
  return null;
}

export const hasMailer = () => Boolean(provider() && process.env.MAIL_FROM);

/** The provider in use, for the admin panel to show. */
export const mailerName = () => provider();

/** `MAIL_FROM` takes either "info@shop.nl" or "HOODFASH <info@shop.nl>". */
function parseFrom(): { email: string; name?: string } {
  const raw = (process.env.MAIL_FROM ?? "").trim();
  const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    const name = match[1].replace(/^"|"$/g, "").trim();
    return { email: match[2].trim(), name: name || undefined };
  }
  return { email: raw, name: process.env.MAIL_FROM_NAME || undefined };
}

interface SendArgs {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendMail({
  to,
  subject,
  html,
  replyTo,
}: SendArgs): Promise<{ sent: boolean; error?: string }> {
  const which = provider();
  if (!which || !process.env.MAIL_FROM) {
    return { sent: false, error: "Geen mailsleutel ingesteld." };
  }

  const from = parseFrom();
  // Replies should land in the shop's own inbox, not bounce off the sender.
  const reply = replyTo ?? process.env.MAIL_REPLY_TO ?? from.email;

  let url: string;
  let headers: Record<string, string>;
  let body: unknown;

  if (which === "brevo") {
    url = "https://api.brevo.com/v3/smtp/email";
    headers = {
      "api-key": process.env.BREVO_API_KEY as string,
      "content-type": "application/json",
      accept: "application/json",
    };
    body = {
      sender: { email: from.email, ...(from.name ? { name: from.name } : {}) },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      replyTo: { email: reply },
    };
  } else if (which === "smtp2go") {
    url = "https://api.smtp2go.com/v3/email/send";
    headers = {
      "X-Smtp2go-Api-Key": process.env.SMTP2GO_API_KEY as string,
      "content-type": "application/json",
      accept: "application/json",
    };
    body = {
      sender: from.name ? `${from.name} <${from.email}>` : from.email,
      to: [to],
      subject,
      html_body: html,
      custom_headers: [{ header: "Reply-To", value: reply }],
    };
  } else {
    url = "https://api.resend.com/emails";
    headers = {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    };
    body = {
      from: from.name ? `${from.name} <${from.email}>` : from.email,
      to: [to],
      subject,
      html,
      reply_to: reply,
    };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return {
        sent: false,
        error: `${which}: ${detail.slice(0, 300) || `HTTP ${res.status}`}`,
      };
    }

    // SMTP2GO answers 200 with a failures array rather than an error status.
    if (which === "smtp2go") {
      const payload = (await res.json().catch(() => null)) as {
        data?: { succeeded?: number; failures?: unknown[] };
      } | null;
      if (payload?.data && (payload.data.succeeded ?? 0) < 1) {
        return {
          sent: false,
          error: `smtp2go: ${JSON.stringify(payload.data.failures ?? []).slice(0, 300)}`,
        };
      }
    }

    return { sent: true };
  } catch (error) {
    return { sent: false, error: String(error).slice(0, 300) };
  }
}

// The address customers know, not where WordPress happens to run.
// It stays the apex through the move, which is the whole point of it.
const SHOP_URL = "https://hoodfash.com";

function layout(body: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111">
${body}
<p style="margin-top:28px;font-size:13px;color:#777">HOODFASH · <a href="${SHOP_URL}" style="color:#0072c6">hoodfash.com</a></p>
</div>`;
}

const sizeLine = (size: string | null) => (size ? ` in maat <strong>${size}</strong>` : "");

/** Sent the moment someone asks to hear about a size that is gone. */
export async function sendStockAlertConfirmation({
  name,
  email,
  productName,
  productSlug,
  size,
}: {
  name: string;
  email: string;
  productName: string;
  productSlug: string;
  size: string | null;
}) {
  return sendMail({
    to: email,
    subject: `We houden je op de hoogte: ${productName}`,
    html: layout(
      `<p>Hoi ${name},</p>
<p>Je staat op de lijst voor <strong>${productName}</strong>${sizeLine(size)}. Zodra het terug op voorraad is, krijg je van ons een mail.</p>
<p><a href="${SHOP_URL}/product/${productSlug}" style="color:#0072c6">Bekijk het product</a></p>`
    ),
  });
}

/** Sent from the admin panel once the size is back. */
export async function sendBackInStockMail({
  name,
  email,
  productName,
  productSlug,
  size,
}: {
  name: string;
  email: string;
  productName: string;
  productSlug: string;
  size: string | null;
}) {
  return sendMail({
    to: email,
    subject: `Weer op voorraad: ${productName}`,
    html: layout(
      `<p>Hoi ${name},</p>
<p><strong>${productName}</strong>${sizeLine(size)} is weer op voorraad.</p>
<p>Wees er snel bij, op is op.</p>
<p><a href="${SHOP_URL}/product/${productSlug}" style="display:inline-block;background:#000;color:#fff;padding:12px 22px;text-decoration:none;font-weight:bold">Bestel nu</a></p>`
    ),
  });
}
