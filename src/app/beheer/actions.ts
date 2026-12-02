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
import { refreshCatalogue } from "@/lib/cache-tags";
import {
  addOrderNote,
  addVariation,
  canWriteToWoo,
  duplicateProduct,
  getEditableProduct,
  listOrderNotes,
  listOrdersSince,
  ORDER_STATUS_LABELS,
  saveProductFields,
  saveProductImages,
  setOrderStatus,
  tallyOrdersSince,
  saveVariation,
  searchShop,
  setProductPrice,
  setProductStock,
  type EditableProduct,
  type ProductPatch,
  type OrderNote,
  type OrderPage,
  type OrderTally,
  type ShopSearchRow,
  type VariationPatch,
} from "@/lib/wooAdmin";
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

/**
 * The running order of one collection.
 *
 * Saved per category slug, so Winterjassen can lead with a coat that
 * sits nowhere near the front of the shop as a whole. An empty list
 * clears it and the collection goes back to the shop's own order.
 */
/**
 * Throws away every cached copy of the shop and reads it again.
 *
 * The webhook does this by itself when WooCommerce reports a change,
 * but a webhook can be switched off, mis-addressed or simply not fire
 * for the kind of edit you made — swapping a photo, for one. This is
 * the lever that always works.
 */
export async function refreshFromShop(): Promise<ActionState> {
  try {
    await assertAuth();
    refreshCatalogue();
    refreshStorefront();
    return {
      ok: true,
      message:
        "De winkel is opnieuw uitgelezen. Ververs de pagina om het te zien.",
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Verversen mislukt." };
  }
}

export async function saveCategoryOrder(
  category: string,
  slugs: string[]
): Promise<ActionState> {
  try {
    await assertAuth();
    const slug = category.trim();
    if (!slug) return { error: "Geen categorie gekozen." };

    const content = await getContent();
    const next = { ...(content.categoryOrder ?? {}) };
    if (slugs.length === 0) delete next[slug];
    else next[slug] = slugs;

    await patchContent({ categoryOrder: next });
    refreshStorefront();
    revalidatePath("/beheer/producten");
    return {
      ok: true,
      message:
        slugs.length === 0
          ? "Eigen volgorde gewist; deze categorie volgt de winkel weer."
          : "Volgorde van deze categorie opgeslagen.",
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

/**
 * A price, written straight into WooCommerce.
 *
 * This is the one thing in the panel that changes the shop itself rather
 * than how this site presents it, so it is deliberate about saying what
 * it did. An empty sale price is how WooCommerce ends a sale, so an
 * empty field is passed through rather than ignored.
 */
export async function savePrice(
  productId: number,
  regular: string,
  sale: string
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) {
      return {
        error:
          "Geen schrijfsleutel. Zet WOO_CONSUMER_KEY en WOO_CONSUMER_SECRET in de omgeving.",
      };
    }

    const clean = (value: string) => value.replace(",", ".").trim();
    const regularPrice = clean(regular);
    const salePrice = clean(sale);

    if (regularPrice && Number.isNaN(Number(regularPrice))) {
      return { error: "De normale prijs is geen getal." };
    }
    if (salePrice && Number.isNaN(Number(salePrice))) {
      return { error: "De actieprijs is geen getal." };
    }
    if (salePrice && regularPrice && Number(salePrice) > Number(regularPrice)) {
      return { error: "De actieprijs is hoger dan de normale prijs." };
    }

    const result = await setProductPrice({
      id: productId,
      regularPrice: regularPrice || undefined,
      salePrice,
    });
    if (!result.ok) return { error: result.error ?? "WooCommerce weigerde dit." };

    refreshStorefront();
    revalidatePath("/beheer/producten");
    return {
      ok: true,
      message: salePrice
        ? `Prijs aangepast in WooCommerce: € ${salePrice} (van € ${regularPrice}).`
        : `Prijs aangepast in WooCommerce: € ${regularPrice}. De actie staat uit.`,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

/** In or out of stock, written straight into WooCommerce. */
export async function saveStock(
  productId: number,
  inStock: boolean
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) {
      return { error: "Geen schrijfsleutel voor WooCommerce ingesteld." };
    }
    const result = await setProductStock(productId, inStock);
    if (!result.ok) return { error: result.error ?? "WooCommerce weigerde dit." };

    refreshStorefront();
    revalidatePath("/beheer/producten");
    return {
      ok: true,
      message: inStock
        ? "Op voorraad gezet in WooCommerce."
        : "Uitverkocht gezet in WooCommerce.",
    };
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

/* ------------------------------------------------------------------ *
 * The product editor
 *
 * Every one of these writes straight into WooCommerce over the REST API
 * and then drops the storefront's cache, so a change is on hoodfash.com
 * by the time the panel has finished saying it saved. There is no copy
 * of the catalogue here to keep in step: the shop holds the only one.
 * ------------------------------------------------------------------ */

export interface DataState<T> {
  ok?: boolean;
  error?: string;
  data?: T;
}

/** Searches the live shop, drafts and sold-out products included. */
export async function searchShopProducts(
  query: string,
  page = 1
): Promise<DataState<ShopSearchRow[]>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await searchShop(query, page);
    if (!res.ok) return { error: res.error ?? "Zoeken mislukt." };
    return { ok: true, data: res.data ?? [] };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Zoeken mislukt." };
  }
}

/** Reads one product fresh from the shop, never from the cache. */
export async function loadProduct(
  id: number
): Promise<DataState<EditableProduct>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await getEditableProduct(id);
    if (!res.ok || !res.data) return { error: res.error ?? "Niet gevonden." };
    return { ok: true, data: res.data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Laden mislukt." };
  }
}

const asPrice = (value: string | undefined) =>
  value === undefined ? undefined : value.replace(",", ".").trim();

/** Saves the product's own fields. */
export async function saveProduct(
  id: number,
  patch: ProductPatch
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };

    const regular = asPrice(patch.regularPrice);
    const sale = asPrice(patch.salePrice);
    if (regular && Number.isNaN(Number(regular)))
      return { error: "De normale prijs is geen getal." };
    if (sale && Number.isNaN(Number(sale)))
      return { error: "De actieprijs is geen getal." };
    if (sale && regular && Number(sale) > Number(regular))
      return { error: "De actieprijs is hoger dan de normale prijs." };

    const res = await saveProductFields(id, {
      ...patch,
      regularPrice: regular,
      salePrice: sale,
    });
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };

    refreshStorefront();
    revalidatePath("/beheer/producten");
    return { ok: true, message: "Opgeslagen in WooCommerce." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

/** Saves one size: its price, its stock, or how many are left. */
export async function saveSize(
  productId: number,
  variationId: number,
  patch: VariationPatch
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };

    const regular = asPrice(patch.regularPrice);
    const sale = asPrice(patch.salePrice);
    if (regular && Number.isNaN(Number(regular)))
      return { error: "De normale prijs is geen getal." };
    if (sale && Number.isNaN(Number(sale)))
      return { error: "De actieprijs is geen getal." };

    const res = await saveVariation(productId, variationId, {
      ...patch,
      regularPrice: regular,
      salePrice: sale,
    });
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };

    refreshStorefront();
    return { ok: true, message: "Maat bijgewerkt in WooCommerce." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

/** Adds a size that this product did not have yet. */
export async function addSize(
  productId: number,
  size: string
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await addVariation(productId, size);
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };
    refreshStorefront();
    return { ok: true, message: `Maat ${size.trim()} toegevoegd.` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Toevoegen mislukt." };
  }
}

/** Copies a product as a draft and hands back where to edit it. */
export async function copyProduct(
  id: number
): Promise<DataState<{ id: number; name: string }>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await duplicateProduct(id);
    if (!res.ok || !res.data) return { error: res.error ?? "Kopiëren mislukt." };
    revalidatePath("/beheer/producten");
    return { ok: true, data: res.data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Kopiëren mislukt." };
  }
}

/* ------------------------------------------------------------------ *
 * Photos and orders
 * ------------------------------------------------------------------ */

/** Replaces a product's gallery with this exact list, in this order. */
export async function saveImages(
  productId: number,
  images: { id?: number; src?: string }[]
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    if (images.length === 0) {
      return { error: "Een product zonder foto laat zich niet verkopen." };
    }
    const res = await saveProductImages(productId, images);
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };
    refreshStorefront();
    return {
      ok: true,
      message:
        images.length === 1
          ? "Foto opgeslagen."
          : `${images.length} foto's opgeslagen, de eerste is de hoofdfoto.`,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}

/** One page of orders, straight from WooCommerce. */
export async function loadOrders(
  sinceIso: string,
  page = 1,
  status = ""
): Promise<DataState<OrderPage>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await listOrdersSince(sinceIso, page, 25, status);
    if (!res.ok || !res.data) return { error: res.error ?? "Laden mislukt." };
    return { ok: true, data: res.data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Laden mislukt." };
  }
}

/** Counts and turnover since a date. */
export async function loadOrderTally(
  sinceIso: string
): Promise<DataState<OrderTally>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await tallyOrdersSince(sinceIso);
    if (!res.ok || !res.data) return { error: res.error ?? "Tellen mislukt." };
    return { ok: true, data: res.data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Tellen mislukt." };
  }
}

/**
 * Moves an order to another status.
 *
 * Setting a bank transfer to "Betaald" is what tells WooCommerce the
 * money arrived, and that is the moment it counts the stock down. So
 * this is a real change to the shop, not a label.
 */
export async function changeOrderStatus(
  id: number,
  status: string
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await setOrderStatus(id, status);
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };
    refreshStorefront();
    revalidatePath("/beheer/bestellingen");
    return {
      ok: true,
      message: `Bestelling staat nu op "${ORDER_STATUS_LABELS[status] ?? status}".`,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Wijzigen mislukt." };
  }
}

/** The payment trail and every note on one order. */
export async function loadOrderNotes(
  orderId: number
): Promise<DataState<OrderNote[]>> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await listOrderNotes(orderId);
    if (!res.ok || !res.data) return { error: res.error ?? "Laden mislukt." };
    return { ok: true, data: res.data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Laden mislukt." };
  }
}

/** Writes a note, and mails it to the buyer when asked to. */
export async function writeOrderNote(
  orderId: number,
  note: string,
  toCustomer: boolean
): Promise<ActionState> {
  try {
    await assertAuth();
    if (!canWriteToWoo()) return { error: "Geen schrijfsleutel ingesteld." };
    const res = await addOrderNote(orderId, note, toCustomer);
    if (!res.ok) return { error: res.error ?? "WooCommerce weigerde dit." };
    return {
      ok: true,
      message: toCustomer
        ? "Notitie opgeslagen en naar de klant gemaild."
        : "Interne notitie opgeslagen.",
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}
