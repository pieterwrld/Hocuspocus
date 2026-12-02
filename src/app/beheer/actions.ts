"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  adminConfigured,
  createSession,
  destroySession,
  isAuthed,
  passwordMatches,
} from "@/lib/admin-auth";
import { take } from "@/lib/rate-limit";
import {
  getContent,
  patchContent,
  type ProductOverride,
  type SizeChart,
} from "@/lib/content";

export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

async function assertAuth() {
  if (!(await isAuthed())) throw new Error("Niet ingelogd.");
}

/** Storefront pages that render editable content. */
function refreshStorefront() {
  revalidatePath("/", "layout");
}

export async function login(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!adminConfigured()) {
    return {
      error:
        "Er is nog geen wachtwoord ingesteld. Zet ADMIN_PASSWORD in de omgevingsvariabelen van het project.",
    };
  }
  // A password form with no limit is a password that gets guessed. Ten
  // tries per five minutes is far more than a person needs and far less
  // than a script wants. Counted per instance, so it slows an attack
  // rather than stopping it; see the note in rate-limit.ts.
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "onbekend";
  const allowance = take(`beheer-login:${ip}`, 10, 5 * 60_000);
  if (!allowance.ok) {
    return {
      error: `Te veel pogingen. Probeer het over ${allowance.retryAfter} seconden opnieuw.`,
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    return { error: "Wachtwoord klopt niet." };
  }
  await createSession();
  redirect("/beheer");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/beheer/login");
}

export async function saveTexts(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    await assertAuth();
    const content = await getContent();
    const texts = { ...content.texts };

    // Only the slots this form submitted are touched.
    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("slot:")) continue;
      const slot = key.slice(5);
      const next = String(value).trim();
      if (next) texts[slot] = next;
      else delete texts[slot];
    }

    await patchContent({ texts });
    refreshStorefront();
    revalidatePath("/beheer/teksten");
    return { ok: true, message: "Teksten opgeslagen." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

export async function setImage(
  slot: string,
  url: string | null
): Promise<ActionState> {
  try {
    await assertAuth();
    const content = await getContent();
    const images = { ...content.images };
    if (url) images[slot] = url;
    else delete images[slot];

    await patchContent({ images });
    refreshStorefront();
    revalidatePath("/beheer/media");
    return { ok: true, message: url ? "Foto vervangen." : "Terug naar standaard." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

export async function setProductOverride(
  slug: string,
  patch: ProductOverride
): Promise<ActionState> {
  try {
    await assertAuth();
    const content = await getContent();
    const current = content.productOverrides[slug] ?? {};
    const merged: ProductOverride = { ...current, ...patch };

    // Drop empty keys so the stored document stays readable.
    if (!merged.hidden) delete merged.hidden;
    if (!merged.sizeChartId) delete merged.sizeChartId;
    if (!merged.badge) delete merged.badge;

    const productOverrides = { ...content.productOverrides };
    if (Object.keys(merged).length) productOverrides[slug] = merged;
    else delete productOverrides[slug];

    await patchContent({ productOverrides });
    refreshStorefront();
    revalidatePath("/beheer/producten");
    return { ok: true, message: "Opgeslagen." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

export async function saveProductOrder(slugs: string[]): Promise<ActionState> {
  try {
    await assertAuth();
    await patchContent({ productOrder: slugs });
    refreshStorefront();
    revalidatePath("/beheer/producten");
    return { ok: true, message: "Volgorde opgeslagen." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

export async function saveSizeCharts(charts: SizeChart[]): Promise<ActionState> {
  try {
    await assertAuth();
    await patchContent({ sizeCharts: charts });
    refreshStorefront();
    revalidatePath("/beheer/maattabellen");
    return { ok: true, message: "Maattabellen opgeslagen." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

export async function saveCategoryCharts(
  mapping: Record<string, string>
): Promise<ActionState> {
  try {
    await assertAuth();
    const categorySizeChart: Record<string, string> = {};
    for (const [slug, id] of Object.entries(mapping)) {
      if (id) categorySizeChart[slug] = id;
    }
    await patchContent({ categorySizeChart });
    refreshStorefront();
    revalidatePath("/beheer/maattabellen");
    return { ok: true, message: "Koppeling opgeslagen." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}
