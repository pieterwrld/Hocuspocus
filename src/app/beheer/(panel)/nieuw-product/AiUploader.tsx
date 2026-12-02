"use client";

import { useRef, useState } from "react";

interface Photo {
  /** Where it lives now; this is what WooCommerce will fetch. */
  url: string;
  name: string;
  busy?: boolean;
  /** Set once a white-background version replaced the original here. */
  whitened?: boolean;
}

interface Fields {
  brand: string;
  name: string;
  category: string;
  colours: string[];
  description: string;
  sizes: string[];
  confidence: string;
  doubt: string;
}

export interface WooCategoryOption {
  id: number;
  name: string;
  count: number;
}

const RUNS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const SHOE_RUN = ["39", "40", "41", "42", "43", "44", "45", "46"];

const field =
  "w-full border border-line-strong bg-bone px-3 py-2.5 text-[14px] outline-none transition-colors focus:border-navy";
const label = "mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-ink-muted";

export function AiUploader({
  categories,
  canPublish,
  hasKey,
}: {
  categories: WooCategoryOption[];
  canPublish: boolean;
  hasKey: boolean;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState<{ name: string; url: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [fields, setFields] = useState<Fields>({
    brand: "",
    name: "",
    category: "",
    colours: [],
    description: "",
    sizes: [],
    confidence: "",
    doubt: "",
  });
  const [chosenCategories, setChosenCategories] = useState<number[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [regularPrice, setRegularPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [draft, setDraft] = useState(true);

  const set = <K extends keyof Fields>(key: K) => (value: Fields[K]) =>
    setFields((current) => ({ ...current, [key]: value }));

  /* ---- photos ---------------------------------------------------- */

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setNotice(null);
    setUploading(true);

    for (const file of Array.from(files).slice(0, 4)) {
      const body = new FormData();
      body.append("file", file);
      body.append("slot", "ai-product");

      const res = await fetch("/api/beheer/upload", { method: "POST", body }).catch(
        () => null
      );
      const data = await res?.json().catch(() => null);

      if (!res?.ok || !data?.url) {
        setNotice({
          ok: false,
          text: data?.error ?? `${file.name} kon niet geüpload worden.`,
        });
        continue;
      }
      setPhotos((current) => [...current, { url: data.url, name: file.name }]);
    }

    setUploading(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  /** Fetches the stored photo back and asks for a white-background version. */
  async function whiten(index: number) {
    const photo = photos[index];
    if (!photo) return;
    setNotice(null);
    setPhotos((c) => c.map((p, i) => (i === index ? { ...p, busy: true } : p)));

    const source = await fetch(photo.url).then((r) => r.blob()).catch(() => null);
    if (!source) {
      setPhotos((c) => c.map((p, i) => (i === index ? { ...p, busy: false } : p)));
      setNotice({ ok: false, text: "De foto kon niet opgehaald worden." });
      return;
    }

    const body = new FormData();
    body.append("action", "achtergrond");
    body.append("file", source, photo.name);

    const res = await fetch("/api/beheer/ai", { method: "POST", body }).catch(
      () => null
    );
    const data = await res?.json().catch(() => null);

    if (!res?.ok || !data?.url) {
      setPhotos((c) => c.map((p, i) => (i === index ? { ...p, busy: false } : p)));
      setNotice({
        ok: false,
        text: data?.error ?? "De witte achtergrond is niet gelukt.",
      });
      return;
    }

    setPhotos((c) =>
      c.map((p, i) =>
        i === index ? { url: data.url, name: p.name, whitened: true } : p
      )
    );
    setNotice({ ok: true, text: "Witte achtergrond klaar. De oude foto blijft bewaard." });
  }

  /* ---- analysis --------------------------------------------------- */

  async function analyse() {
    if (photos.length === 0) return;
    setNotice(null);
    setThinking(true);

    const body = new FormData();
    body.append("action", "analyse");
    for (const photo of photos.slice(0, 2)) body.append("url", photo.url);

    const res = await fetch("/api/beheer/ai", { method: "POST", body }).catch(
      () => null
    );
    const data = await res?.json().catch(() => null);
    setThinking(false);

    if (!res?.ok || !data?.fields) {
      setNotice({ ok: false, text: data?.error ?? "De analyse is niet gelukt." });
      return;
    }

    const found = data.fields as Fields;
    setFields(found);
    if (found.sizes.length > 0) setSizes(found.sizes);

    // Pre-select the category it named, if the shop has one by that name.
    const match = categories.find(
      (c) => c.name.toLowerCase() === found.category.toLowerCase()
    );
    if (match) setChosenCategories((c) => [...new Set([...c, match.id])]);

    setNotice({
      ok: found.confidence === "hoog",
      text:
        found.confidence === "hoog"
          ? "Gelezen. Loop de velden na en vul de prijs in."
          : `De AI twijfelt (${found.confidence}). ${found.doubt || "Controleer merk en naam zelf."}`,
    });
  }

  /* ---- publish ---------------------------------------------------- */

  async function publish() {
    setNotice(null);
    setPublishing(true);

    const res = await fetch("/api/beheer/publiceer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fields.name,
        description: fields.description,
        categoryIds: chosenCategories,
        imageUrls: photos.map((p) => p.url),
        regularPrice,
        salePrice,
        sizes,
        colours: fields.colours,
        draft,
      }),
    }).catch(() => null);

    const data = await res?.json().catch(() => null);
    setPublishing(false);

    if (!res?.ok || !data?.product) {
      setNotice({ ok: false, text: data?.error ?? "Publiceren is niet gelukt." });
      return;
    }

    setDone({ name: data.product.name, url: data.product.permalink });
    setNotice({
      ok: true,
      text:
        data.product.warning ??
        `Aangemaakt met ${data.product.variations} maten${draft ? " als concept" : " en live"}.`,
    });
  }

  function startOver() {
    setPhotos([]);
    setFields({
      brand: "",
      name: "",
      category: "",
      colours: [],
      description: "",
      sizes: [],
      confidence: "",
      doubt: "",
    });
    setChosenCategories([]);
    setSizes([]);
    setRegularPrice("");
    setSalePrice("");
    setDone(null);
    setNotice(null);
  }

  const ready =
    photos.length > 0 &&
    fields.name.trim().length > 1 &&
    sizes.length > 0 &&
    regularPrice.trim().length > 0;

  /* ---- screen ------------------------------------------------------ */

  if (done) {
    return (
      <div className="border border-line bg-ivory p-8">
        <p className="eyebrow mb-3 text-forest">Aangemaakt</p>
        <h2 className="h-display mb-3 text-[24px]">{done.name}</h2>
        {notice && <p className="mb-6 text-[14px] text-ink-soft">{notice.text}</p>}
        <div className="flex flex-wrap gap-3">
          <a
            href={done.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pill pill-navy"
          >
            Bekijk in de winkel
          </a>
          <button type="button" onClick={startOver} className="pill">
            Nog een product
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <p
          role="status"
          className={`border-l-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
            notice.ok
              ? "border-forest bg-forest/5 text-ink"
              : "border-clay bg-clay/5 text-clay"
          }`}
        >
          {notice.text}
        </p>
      )}

      {/* ---- 1. photos ---- */}
      <section className="border border-line bg-ivory p-5">
        <Step n="1" title="Foto's" note="De eerste foto wordt de hoofdfoto." />

        <div className="mt-4 flex flex-wrap items-start gap-3">
          {photos.map((photo, index) => (
            <figure key={photo.url} className="w-[132px]">
              <span className="relative block h-[168px] w-[132px] border border-line bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-0 top-0 bg-navy px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-ink-invert">
                    Hoofd
                  </span>
                )}
                {photo.whitened && (
                  <span className="absolute right-0 top-0 bg-forest px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-ink-invert">
                    Wit
                  </span>
                )}
              </span>
              <div className="mt-1.5 flex gap-1">
                <button
                  type="button"
                  disabled={!hasKey || photo.busy}
                  onClick={() => whiten(index)}
                  title="Zet dit product op een witte achtergrond"
                  className="flex h-8 flex-1 items-center justify-center border border-line-strong text-[9.5px] uppercase tracking-[0.1em] transition-colors hover:border-navy disabled:opacity-40"
                >
                  {photo.busy ? "Bezig…" : "Wit maken"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPhotos((c) => c.filter((_, i) => i !== index))
                  }
                  aria-label="Foto verwijderen"
                  className="flex h-8 w-8 items-center justify-center border border-line-strong text-[13px] transition-colors hover:border-clay hover:text-clay"
                >
                  ×
                </button>
              </div>
            </figure>
          ))}

          <label className="flex h-[168px] w-[132px] cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed border-line-strong text-center transition-colors hover:border-navy">
            <span className="text-[22px] leading-none text-ink-muted">+</span>
            <span className="px-2 text-[11px] text-ink-soft">
              {uploading ? "Uploaden…" : "Foto kiezen"}
            </span>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(e) => void upload(e.target.files)}
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => void analyse()}
          disabled={photos.length === 0 || thinking || !hasKey}
          className="btn-block mt-5 !py-3.5 !text-[11px] disabled:opacity-40"
        >
          {thinking ? "De AI kijkt naar de foto…" : "Lees het product uit de foto"}
        </button>
        {!hasKey && (
          <p className="mt-2.5 text-[12px] text-clay">
            Er staat nog geen OPENAI_API_KEY in de omgeving, dus de AI-knoppen
            doen niets.
          </p>
        )}
      </section>

      {/* ---- 2. the fields ---- */}
      <section className="border border-line bg-ivory p-5">
        <Step
          n="2"
          title="Gegevens"
          note="Door de AI ingevuld. Jij bepaalt wat er blijft staan."
        />

        {fields.confidence && fields.confidence !== "hoog" && (
          <p className="mt-3 border-l-2 border-camel bg-camel/10 px-3 py-2 text-[13px]">
            De AI was niet zeker van zichzelf. Controleer vooral het merk en de
            naam.
          </p>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <span className={label}>Merk</span>
            <input
              value={fields.brand}
              onChange={(e) => set("brand")(e.target.value)}
              placeholder="Leeg als de AI het niet zeker wist"
              className={field}
            />
          </div>
          <div>
            <span className={label}>Productnaam *</span>
            <input
              value={fields.name}
              onChange={(e) => set("name")(e.target.value)}
              placeholder="bijv. Moncler Maya Donsjas"
              className={field}
            />
          </div>
        </div>

        <div className="mt-4">
          <span className={label}>Omschrijving</span>
          <textarea
            value={fields.description}
            onChange={(e) => set("description")(e.target.value)}
            rows={3}
            className={`${field} resize-y`}
          />
        </div>

        <div className="mt-4">
          <span className={label}>Kleuren</span>
          <input
            value={fields.colours.join(", ")}
            onChange={(e) =>
              set("colours")(
                e.target.value.split(",").map((v) => v.trim()).filter(Boolean)
              )
            }
            placeholder="zwart, grijs"
            className={field}
          />
        </div>
      </section>

      {/* ---- 3. categories ---- */}
      <section className="border border-line bg-ivory p-5">
        <Step
          n="3"
          title="Categorieën"
          note="Dit bepaalt waar het product in de winkel terechtkomt."
        />
        <div className="mt-4 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
          {categories.map((category) => {
            const on = chosenCategories.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  setChosenCategories((c) =>
                    on ? c.filter((id) => id !== category.id) : [...c, category.id]
                  )
                }
                className={`flex h-8 items-center gap-1.5 border px-2.5 text-[11.5px] transition-colors ${
                  on
                    ? "border-navy bg-navy text-ink-invert"
                    : "border-line-strong text-ink-soft hover:border-navy"
                }`}
              >
                {category.name}
                <span className="tabular opacity-55">{category.count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---- 4. sizes and price ---- */}
      <section className="border border-line bg-ivory p-5">
        <Step
          n="4"
          title="Maten en prijs"
          note="Elke maat wordt een variant die los te koop is."
        />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {[...RUNS, ...SHOE_RUN].map((size) => {
            const on = sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() =>
                  setSizes((c) =>
                    on ? c.filter((s) => s !== size) : [...c, size]
                  )
                }
                className={`tabular flex h-9 min-w-10 items-center justify-center border px-2 text-[12.5px] transition-colors ${
                  on
                    ? "border-navy bg-navy text-ink-invert"
                    : "border-line-strong text-ink-soft hover:border-navy"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setSizes(RUNS.slice(1, 6))}
            className="text-[11px] uppercase tracking-[0.14em] text-ink-muted underline-offset-4 hover:underline"
          >
            S t/m XXL
          </button>
          <button
            type="button"
            onClick={() => setSizes([])}
            className="text-[11px] uppercase tracking-[0.14em] text-ink-muted underline-offset-4 hover:underline"
          >
            Wissen
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <span className={label}>Normale prijs * (€)</span>
            <input
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              inputMode="decimal"
              placeholder="120"
              className={`${field} tabular`}
            />
          </div>
          <div>
            <span className={label}>Actieprijs (€)</span>
            <input
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              inputMode="decimal"
              placeholder="leeg = geen actie"
              className={`${field} tabular`}
            />
          </div>
        </div>
      </section>

      {/* ---- 5. publish ---- */}
      <section className="border border-line bg-ivory p-5">
        <Step n="5" title="Plaatsen" note="Het product wordt in WooCommerce aangemaakt." />

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2.5 text-[13.5px]">
            <input
              type="checkbox"
              checked={draft}
              onChange={(e) => setDraft(e.target.checked)}
              className="h-4 w-4"
            />
            Eerst als concept, nog niet zichtbaar in de winkel
          </label>
        </div>

        <button
          type="button"
          onClick={() => void publish()}
          disabled={!ready || publishing || !canPublish}
          className="btn-block mt-5 !py-4 disabled:opacity-40"
        >
          {publishing
            ? "Bezig met plaatsen…"
            : draft
              ? "Als concept in WooCommerce zetten"
              : "Live zetten in de winkel"}
        </button>

        {!canPublish && (
          <p className="mt-2.5 text-[12px] text-clay">
            Geen schrijfsleutel voor WooCommerce, dus plaatsen kan nu niet.
          </p>
        )}
        {canPublish && !ready && (
          <p className="mt-2.5 text-[12px] text-ink-muted">
            Nog nodig: {[
              photos.length === 0 && "een foto",
              fields.name.trim().length < 2 && "een naam",
              sizes.length === 0 && "minstens één maat",
              !regularPrice.trim() && "een prijs",
            ]
              .filter(Boolean)
              .join(", ")}
            .
          </p>
        )}
      </section>
    </div>
  );
}

function Step({ n, title, note }: { n: string; title: string; note: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="tabular text-[12px] text-camel">{n}</span>
      <div>
        <h2 className="font-condensed text-[15px] font-bold uppercase tracking-[0.14em]">
          {title}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-ink-muted">{note}</p>
      </div>
    </div>
  );
}
