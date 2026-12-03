import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { refreshCatalogue } from "@/lib/cache-tags";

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
  const raw = await request.text();
  const topic = request.headers.get("x-wc-webhook-topic") ?? "ping";

  // WooCommerce pings on save, and some versions send that ping unsigned.
  // An empty body carries no instruction and causes no work, so answering
  // it plainly costs nothing — and refusing it would have WooCommerce log
  // a failed delivery and, after a few, switch the webhook off by itself.
  if (!raw.trim()) {
    return NextResponse.json({ ok: true, topic: "ping" });
  }

  const secret = process.env.WOO_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Geen webhook-secret ingesteld." },
      { status: 503 }
    );
  }

  // Anything that actually drops the cache must be signed: the endpoint is
  // public, so an unsigned caller could otherwise force a refetch at will
  // and stampede the live shop.
  if (!verify(raw, request.headers.get("x-wc-webhook-signature"), secret)) {
    return NextResponse.json({ error: "Ongeldige handtekening." }, { status: 401 });
  }

  // Never let this throw. WooCommerce counts failed deliveries and
  // switches a webhook off after a handful of them, so an error here
  // does not just lose one refresh — it loses every future one too.
  try {
    refreshCatalogue();
  } catch (error) {
    return NextResponse.json(
      { ok: true, topic, warning: String(error).slice(0, 200) },
      { status: 200 }
    );
  }

  return NextResponse.json({ ok: true, topic });
}

/** WooCommerce checks the URL is reachable before saving the webhook. */
export async function GET() {
  return NextResponse.json({ ok: true });
}
