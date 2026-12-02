import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Dutch address suggestions, straight from PDOK's Locatieserver — the
 * government's own address register. It is open, needs no key and returns
 * exactly the "Boompjesweg 1A, 5445NK Landhorst" line the old checkout
 * showed.
 *
 * Proxied here rather than called from the browser so there is no CORS
 * question and the shop's visitors are never sent to a third party.
 */

const SUGGEST =
  "https://api.pdok.nl/bzk/locatieserver/search/v3_1/suggest";
const LOOKUP = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup";

export interface AddressHit {
  id: string;
  label: string;
}

export interface AddressDetail {
  street: string;
  houseNumber: string;
  postcode: string;
  city: string;
}

/** `?q=` returns suggestions, `?id=` resolves one into its parts. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const q = url.searchParams.get("q")?.trim() ?? "";

  try {
    if (id) {
      const res = await fetch(
        `${LOOKUP}?id=${encodeURIComponent(id)}&fl=straatnaam,huis_nlt,postcode,woonplaatsnaam`,
        { cache: "no-store" }
      );
      if (!res.ok) return NextResponse.json({ error: "Niet gevonden." }, { status: 404 });

      const body = await res.json();
      const doc = body?.response?.docs?.[0];
      if (!doc) return NextResponse.json({ error: "Niet gevonden." }, { status: 404 });

      const detail: AddressDetail = {
        street: doc.straatnaam ?? "",
        houseNumber: doc.huis_nlt ?? "",
        // PDOK gives "5445NK"; a space reads better and Woo accepts both.
        postcode: String(doc.postcode ?? "").replace(/^(\d{4})\s*([A-Za-z]{2})$/, "$1 $2"),
        city: doc.woonplaatsnaam ?? "",
      };
      return NextResponse.json({ address: detail });
    }

    if (q.length < 3) return NextResponse.json({ hits: [] });

    const res = await fetch(
      `${SUGGEST}?q=${encodeURIComponent(q)}&fq=type:adres&rows=6`,
      { cache: "no-store" }
    );
    if (!res.ok) return NextResponse.json({ hits: [] });

    const body = await res.json();
    const hits: AddressHit[] = (body?.response?.docs ?? [])
      .map((d: { id?: string; weergavenaam?: string }) => ({
        id: d.id ?? "",
        label: d.weergavenaam ?? "",
      }))
      .filter((h: AddressHit) => h.id && h.label);

    return NextResponse.json({ hits });
  } catch {
    // Suggestions are a convenience; typing the address by hand still works.
    return NextResponse.json({ hits: [] });
  }
}
