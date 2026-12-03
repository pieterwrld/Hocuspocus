import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAuthed } from "@/lib/admin-auth";
import { hasBlobStore } from "@/lib/content";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export async function POST(request: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
  }
  if (!hasBlobStore()) {
    return NextResponse.json(
      { error: "Geen Blob-opslag gekoppeld aan deze omgeving." },
      { status: 503 }
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  const slot = String(form.get("slot") ?? "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Geen bestand ontvangen." }, { status: 400 });
  }
  if (!slot) {
    return NextResponse.json({ error: "Geen plek opgegeven." }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Alleen JPG, PNG, WebP, AVIF of GIF." },
      { status: 415 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Bestand is groter dan 8 MB." },
      { status: 413 }
    );
  }

  // The slot becomes a folder so uploads stay findable in the blob store.
  const safeSlot = slot.replace(/[^a-z0-9.-]/gi, "_");
  const blob = await put(`media/${safeSlot}/${file.name}`, file, {
    access: "public",
    contentType: file.type,
    addRandomSuffix: true,
  });

  return NextResponse.json({ url: blob.url });
}
