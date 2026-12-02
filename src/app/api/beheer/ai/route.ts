import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAuthed } from "@/lib/admin-auth";
import { hasBlobStore } from "@/lib/content";
import { analyseProduct, hasOpenAI, whiteBackground } from "@/lib/openai";
import { KNOWN_BRANDS } from "@/lib/woo";
import { listCategories } from "@/lib/wooAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Vision and image generation are both slow; the default would cut them off. */
export const maxDuration = 120;

/**
 * The AI side of adding a product: look at the photos, and clean them up.
 *
 * Both actions live behind the admin login and cost money per call, so
 * neither runs without someone asking for it. The key stays here.
 */

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
  }
  if (!hasOpenAI()) {
    return NextResponse.json(
      { error: "Er staat geen OPENAI_API_KEY in de omgeving van dit project." },
      { status: 503 }
    );
  }

  const form = await request.formData();
  const action = String(form.get("action") ?? "analyse");

  if (action === "achtergrond") return whiten(form);
  return analyse(form);
}

/** Reads the photos and reports what the product is. */
async function analyse(form: FormData) {
  const urls = form
    .getAll("url")
    .map((v) => String(v))
    .filter((v) => /^https:\/\//.test(v));

  if (urls.length === 0) {
    return NextResponse.json(
      { error: "Upload eerst een foto." },
      { status: 400 }
    );
  }

  // The model picks from what this shop has rather than inventing either.
  const categories = await listCategories();
  const names = (categories.data ?? []).map((c) => c.name);

  const result = await analyseProduct(urls, [...KNOWN_BRANDS], names);
  if (!result.ok || !result.data) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  return NextResponse.json({ ok: true, fields: result.data });
}

/** Puts one photo on a white background and stores the result beside it. */
async function whiten(form: FormData) {
  if (!hasBlobStore()) {
    return NextResponse.json(
      { error: "Geen Blob-opslag gekoppeld aan deze omgeving." },
      { status: 503 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Geen bestand ontvangen." }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Alleen JPG, PNG of WebP." },
      { status: 415 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Bestand is groter dan 10 MB." }, { status: 413 });
  }

  const result = await whiteBackground(file, file.name);
  if (!result.ok || !result.data) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  // Stored as a new file. The original stays untouched, so a cut-out that
  // disappoints never costs you the photo it was made from.
  const blob = await put(
    `media/ai/wit-${Date.now()}-${file.name.replace(/\.[^.]+$/, "")}.png`,
    new Blob([new Uint8Array(result.data)], { type: "image/png" }),
    { access: "public", contentType: "image/png", addRandomSuffix: true }
  );

  return NextResponse.json({ ok: true, url: blob.url });
}
