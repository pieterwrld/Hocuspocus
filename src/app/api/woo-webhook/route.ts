import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { updateTag } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * WooCommerce calls this whenever a product changes, so a price edit in
 * wp-admin shows on the new shop at once instead of waiting out the
 * fifteen-minute cache.
 *
 * WooCommerce signs the body with HMAC-SHA256 and sends it base64 in
 * `X-WC-Webhook-Signature`. Without a matching secret the request is
 * refused: this endpoint is public, so an unsigned caller could otherwise
 * stampede the live shop by forcing a refetch at will.
 */

function verify(raw: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(raw, "utf8")
    .digest("base64");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  // Lengths must match before timingSafeEqual, and comparing them first
  // leaks nothing an attacker cannot already see.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.WOO_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Geen webhook-secret ingesteld." },
      { status: 503 }
    );
  }

  const raw = await request.text();

  if (!verify(raw, request.headers.get("x-wc-webhook-signature"), secret)) {
    return NextResponse.json({ error: "Ongeldige handtekening." }, { status: 401 });
  }

  // WooCommerce pings the endpoint with an empty body when the webhook is
  // created. Answering 200 is what marks it active.
  const topic = request.headers.get("x-wc-webhook-topic") ?? "ping";
  if (!raw.trim()) return NextResponse.json({ ok: true, topic: "ping" });

  updateTag("catalogue");

  return NextResponse.json({ ok: true, topic });
}

/** WooCommerce checks the URL is reachable before saving the webhook. */
export async function GET() {
  return NextResponse.json({ ok: true });
}
