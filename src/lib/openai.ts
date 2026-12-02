import "server-only";

/**
 * Reading a product photo, and cleaning one up.
 *
 * Two jobs, one key. The vision call looks at the photos and says what
 * the product is; the image call puts it on a clean white background.
 * Both stay on the server — the key never reaches a browser.
 *
 * The model is told to answer in a fixed JSON shape and is given the
 * shop's own brands and categories to choose from, so it picks from what
 * exists rather than inventing a category this shop does not have. When
 * it is not sure it says so, and the panel shows that doubt instead of
 * hiding it, because a wrong brand on a live product is worse than a
 * blank field someone has to fill in.
 */

const CHAT = "https://api.openai.com/v1/chat/completions";
const IMAGES = "https://api.openai.com/v1/images/edits";

/** Long enough for a careful look, short enough to stay inside the route. */
const TIMEOUT_MS = 90_000;

export const hasOpenAI = () => Boolean(process.env.OPENAI_API_KEY);

export interface AnalysedProduct {
  brand: string;
  name: string;
  category: string;
  colours: string[];
  description: string;
  sizes: string[];
  /** "hoog" | "middel" | "laag" */
  confidence: string;
  /** Why it is unsure, empty when it is. */
  doubt: string;
}

export interface AiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function systemPrompt(brands: string[], categories: string[]): string {
  return `Je bent productredacteur bij HOODFASH, een Nederlandse webshop voor premium streetwear en designerkleding.

Je krijgt een of twee foto's van één product. Bepaal wat erop staat en antwoord met uitsluitend één JSON-object, zonder tekst eromheen en zonder markdown.

Velden:
- merk: exact één naam uit deze lijst, of "" als je het niet zeker weet. Verzin nooit een merk.
  ${brands.join(", ")}
- naam: merk plus modelnaam, bijvoorbeeld "Moncler Maya Donsjas". Nederlands. Geen aanprijzende woorden. Kleur alleen als die bij de modelnaam hoort.
- categorie: exact één naam uit deze lijst, of "" als geen enkele past.
  ${categories.join(", ")}
- kleuren: een tot drie kleuren in het Nederlands, de kleur die je ziet vooraan.
- beschrijving: maximaal drie zinnen Nederlands. Beschrijf het materiaal of de uitstraling, het draagmoment, en één kenmerkend detail.
- maten: de maten die je op de foto kunt aflezen van een label of maatlabel. Zie je er geen, geef dan een lege lijst. Verzin geen maten.
- confidence: "hoog", "middel" of "laag"
- twijfel: korte uitleg in het Nederlands als confidence niet hoog is, anders ""

Regels voor de beschrijving, zonder uitzondering:
- Gebruik NOOIT de woorden origineel, authentiek, namaak of replica, ook niet ontkennend.
- Zeg NOOIT iets over leveranciers, herkomst, productie of inkoop.
- Doe GEEN uitspraken over levertijd, verzending of prijs.
- Geen uitroeptekens en geen gedachtestreepjes.

Weet je het merk of het model niet zeker, zet confidence dan op "laag" en laat merk leeg. Een leeg veld is beter dan een gok.`;
}

async function callOpenAI(
  url: string,
  init: RequestInit,
  /** Named in the error, so a wrong model id says so instead of failing vaguely. */
  model = ""
): Promise<{ ok: boolean; body?: unknown; error?: string }> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { ok: false, error: "Er staat nog geen OpenAI-sleutel ingesteld." };

  const abort = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      headers: { Authorization: `Bearer ${key}`, ...(init.headers ?? {}) },
      signal: abort,
      cache: "no-store",
    });

    const text = await res.text();
    const body = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const reason =
        (body as { error?: { message?: string } })?.error?.message ?? "";
      return {
        ok: false,
        error:
          res.status === 401
            ? "De OpenAI-sleutel wordt niet geaccepteerd. Controleer hem in de omgevingsvariabelen."
            : res.status === 429
              ? "Te veel aanvragen of het tegoed is op. Probeer het zo opnieuw."
              : res.status >= 500
                ? "OpenAI is tijdelijk niet bereikbaar. Probeer het zo opnieuw."
                : `OpenAI gaf een fout (${res.status})${model ? ` voor model ${model}` : ""}. ${reason}`.trim(),
      };
    }
    return { ok: true, body };
  } catch (error) {
    const name = (error as Error)?.name;
    return {
      ok: false,
      error:
        name === "TimeoutError"
          ? "OpenAI deed er te lang over. Probeer het met één foto."
          : "Geen verbinding met OpenAI.",
    };
  }
}

/** Pulls the JSON object out of an answer that may be wrapped in prose. */
function readJson(text: string): Record<string, unknown> | null {
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

const str = (value: unknown, max = 300) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const list = (value: unknown, max = 12) =>
  Array.isArray(value)
    ? value.map((v) => str(v, 40)).filter(Boolean).slice(0, max)
    : [];

/**
 * Looks at up to two photos and returns what it believes the product is.
 *
 * @param imageUrls publicly reachable URLs; OpenAI fetches them itself.
 */
export async function analyseProduct(
  imageUrls: string[],
  brands: string[],
  categories: string[]
): Promise<AiResult<AnalysedProduct>> {
  const images = imageUrls.filter(Boolean).slice(0, 2);
  if (images.length === 0) {
    return { ok: false, error: "Geen foto meegegeven." };
  }

  const visionModel = process.env.OPENAI_VISION_MODEL ?? "gpt-4.1";
  const result = await callOpenAI(CHAT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: visionModel,
      // Asking for an object keeps us out of the business of parsing prose.
      response_format: { type: "json_object" },
      max_tokens: 900,
      messages: [
        { role: "system", content: systemPrompt(brands, categories) },
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                images.length > 1
                  ? "Analyseer dit product. De eerste foto is de hoofdfoto, de tweede een extra aanzicht van hetzelfde product."
                  : "Analyseer dit product.",
            },
            ...images.map((url) => ({
              type: "image_url" as const,
              image_url: { url },
            })),
          ],
        },
      ],
    }),
  }, visionModel);

  if (!result.ok) return { ok: false, error: result.error };

  const text =
    (result.body as { choices?: { message?: { content?: string } }[] })
      ?.choices?.[0]?.message?.content ?? "";
  const parsed = readJson(text);
  if (!parsed) {
    return {
      ok: false,
      error: "De AI gaf geen bruikbaar antwoord. Probeer het opnieuw.",
    };
  }

  // Only accept a brand and category the shop actually has: the model is
  // told to pick from the lists, but a hallucinated value must not reach
  // a live product because the prompt asked nicely.
  const brand = str(parsed.merk, 60);
  const category = str(parsed.categorie, 60);

  return {
    ok: true,
    data: {
      brand: brands.includes(brand) ? brand : "",
      name: str(parsed.naam, 140),
      category: categories.includes(category) ? category : "",
      colours: list(parsed.kleuren, 3),
      description: str(parsed.beschrijving, 600),
      sizes: list(parsed.maten, 12),
      confidence: str(parsed.confidence, 10) || "laag",
      doubt: str(parsed.twijfel, 300),
    },
  };
}

/**
 * Puts the product on a clean white background.
 *
 * This costs a generation per photo, so the panel only runs it when
 * asked. The result is a new image; the original is left alone, so a
 * disappointing cut-out never destroys the photo it came from.
 */
export async function whiteBackground(
  file: Blob,
  filename: string
): Promise<AiResult<Buffer>> {
  const imageModel = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1";
  const form = new FormData();
  form.append("model", imageModel);
  form.append("image", file, filename);
  form.append(
    "prompt",
    "Zet exact dit product op een egale, zuiver witte achtergrond met een zachte natuurlijke schaduw eronder. " +
      "Verander niets aan het product zelf: kleur, vorm, logo, textuur en details blijven precies zoals ze zijn. " +
      "Voeg niets toe en laat niets weg. Studiofoto voor een webshop."
  );
  form.append("size", "1024x1024");
  form.append("n", "1");

  const result = await callOpenAI(IMAGES, { method: "POST", body: form }, imageModel);
  if (!result.ok) return { ok: false, error: result.error };

  const b64 = (result.body as { data?: { b64_json?: string; url?: string }[] })
    ?.data?.[0]?.b64_json;
  if (!b64) {
    return { ok: false, error: "Er kwam geen afbeelding terug." };
  }
  return { ok: true, data: Buffer.from(b64, "base64") };
}
