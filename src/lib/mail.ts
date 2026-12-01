import "server-only";

/**
 * A thin Resend client over plain fetch, so the shop gains mail without a
 * dependency. Nothing here throws at the caller: when no key is configured
 * every send is a no-op and the surrounding feature carries on, because the
 * signup itself is already stored.
 */

const API = "https://api.resend.com/emails";

export const hasMailer = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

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
  if (!hasMailer()) return { sent: false, error: "Geen mailsleutel ingesteld." };

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { sent: false, error: detail.slice(0, 300) || `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (error) {
    return { sent: false, error: String(error).slice(0, 300) };
  }
}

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
