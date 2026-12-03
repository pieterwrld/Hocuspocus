import { NextResponse } from "next/server";
import { getOrderFor } from "@/lib/wooAdmin";
import { callerKey, take } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Looks up one order for the person who placed it.
 *
 * The order number alone is never enough: numbers count upwards, so that
 * would hand anyone the whole order book. The e-mail on the order has to
 * match as well, and a wrong e-mail is answered exactly like a number
 * that does not exist, so nothing can be learnt by trying.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  // An order number plus an e-mail is a pair worth guessing at volume.
  const allowance = take(callerKey(request, "bestelling"), 20, 5 * 60_000);
  if (!allowance.ok) {
    return NextResponse.json(
      { error: "Te veel pogingen. Probeer het zo nog eens." },
      { status: 429, headers: { "Retry-After": String(allowance.retryAfter) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const raw = typeof body.order === "string" ? body.order : "";
  // People paste "#80355" or "Order 80355" straight out of their mail.
  const id = Number(raw.replace(/[^0-9]/g, ""));
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!id || !EMAIL.test(email)) {
    return NextResponse.json(
      { error: "Vul je bestelnummer en het e-mailadres van je bestelling in." },
      { status: 400 }
    );
  }

  const result = await getOrderFor(id, { email });
  if (!result.ok || !result.data) {
    return NextResponse.json(
      {
        error:
          "We vinden geen bestelling met dit nummer en e-mailadres. Controleer ze allebei, of app ons even.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, order: result.data });
}
