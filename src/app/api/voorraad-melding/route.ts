import { NextResponse } from "next/server";
import { callerKey, take } from "@/lib/rate-limit";
import { addStockAlert, hasBlobStore } from "@/lib/stockAlerts";
import { getProductBySlug } from "@/data/products";
import { fullSizeRun } from "@/data/sizeRuns";
import { sendStockAlertConfirmation } from "@/lib/mail";

export const runtime = "nodejs";

/** Deliberately loose: enough to reject a typo, not to police addresses. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const trim = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  // Every sign-up sends a confirmation mail, so an open form is a way to
  // post mail to strangers on our account and burn the sending quota.
  const allowance = take(callerKey(request, "voorraad"), 10, 10 * 60_000);
  if (!allowance.ok) {
    return NextResponse.json(
      { error: "Te veel aanmeldingen achter elkaar. Probeer het zo nog eens." },
      { status: 429, headers: { "Retry-After": String(allowance.retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const name = trim(payload.name, 120);
  const email = trim(payload.email, 200);
  const phone = trim(payload.phone, 40);
  const slug = typeof payload.slug === "string" ? payload.slug : "";

  if (name.length < 2) {
    return NextResponse.json({ error: "Vul je naam in." }, { status: 400 });
  }

  if (!EMAIL.test(email)) {
    return NextResponse.json(
      { error: "Vul een geldig e-mailadres in." },
      { status: 400 }
    );
  }

  // Resolved server-side, so the stored record cannot be spoofed by the form.
  const product = getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Onbekend product." }, { status: 404 });
  }

  // Any size the product is made in, not only the ones still buyable.
  const run = fullSizeRun(product);
  const size =
    typeof payload.size === "string" && run.includes(payload.size)
      ? payload.size
      : null;

  if (!hasBlobStore()) {
    return NextResponse.json(
      {
        error:
          "Aanmelden kan nu niet. Stuur ons een appje, dan houden we het voor je bij.",
      },
      { status: 503 }
    );
  }

  try {
    await addStockAlert({
      name,
      email,
      phone: phone || undefined,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      size,
      createdAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Aanmelden lukte niet. Probeer het zo nog eens." },
      { status: 500 }
    );
  }

  // Best effort: the signup is already safe, so a mail that will not send
  // must never turn a successful request into an error.
  void sendStockAlertConfirmation({
    name,
    email,
    productName: product.name,
    productSlug: product.slug,
    size,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
