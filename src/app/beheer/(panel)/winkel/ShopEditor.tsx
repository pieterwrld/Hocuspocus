"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Card, Notice, inputClass } from "@/app/beheer/ui";
import {
  addSize,
  copyProduct,
  loadProduct,
  saveProduct,
  saveSize,
  searchShopProducts,
} from "@/app/beheer/actions";
import type { EditableProduct, ShopSearchRow, WooCategory } from "./types";

const euro = (value: string) =>
  value ? `€ ${Number(value).toFixed(2).replace(".", ",")}` : "—";

/** A message that says what happened, in the shop's words when it failed. */
function Result({ state }: { state: { ok?: boolean; error?: string; message?: string } | null }) {
  if (!state) return null;
  if (state.error) return <Notice tone="warn">{state.error}</Notice>;
  if (state.message) return <Notice tone="ok">{state.message}</Notice>;
  return null;
}

export function ShopEditor({ categories }: { categories: WooCategory[] }) {
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<ShopSearchRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  /** The search runs on its own, so typing never waits on the shop. */
  const latest = useRef(0);
  const run = useCallback(async (text: string) => {
    const ticket = ++latest.current;
    setSearching(true);
    setSearchError(null);
    const res = await searchShopProducts(text);
    // A slower earlier search must not overwrite a newer answer.
    if (ticket !== latest.current) return;
    setSearching(false);
    if (res.error) {
      setSearchError(res.error);
      setRows([]);
      return;
    }
    setRows(res.data ?? []);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => void run(query), query ? 350 : 0);
    return () => clearTimeout(id);
  }, [query, run]);

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Zoeken in de winkel"
        description="Op naam, merk of artikelnummer. Leeg laten toont de nieuwste producten."
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Bijvoorbeeld: Hermes Bouncing, of Moncler"
          className={inputClass}
          autoComplete="off"
        />
        <p className="mt-2 text-[12.5px] text-ink-soft">
          {searching
            ? "Zoeken in WooCommerce…"
            : `${rows.length} ${rows.length === 1 ? "product" : "producten"}`}
        </p>
      </Card>

      {searchError && <Notice tone="warn">{searchError}</Notice>}

      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <ProductRow
            key={row.id}
            row={row}
            categories={categories}
            open={openId === row.id}
            onToggle={() => setOpenId(openId === row.id ? null : row.id)}
          />
        ))}
      </div>
    </div>
  );
}

function ProductRow({
  row,
  categories,
  open,
  onToggle,
}: {
  row: ShopSearchRow;
  categories: WooCategory[];
  open: boolean;
  onToggle: () => void;
}) {
  const [product, setProduct] = useState<EditableProduct | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    const res = await loadProduct(row.id);
    setLoading(false);
    if (res.error) {
      setLoadError(res.error);
      return;
    }
    setLoadError(null);
    setProduct(res.data ?? null);
  }, [row.id]);

  /**
   * Fetched on the click that opens the row, not in an effect.
   *
   * The product is only read when someone asks to see it, so the click
   * is the right place: an effect would fire a second render for every
   * row that happens to be open, and React is right to complain.
   */
  const handleToggle = () => {
    const opening = !open;
    onToggle();
    if (opening && !product && !loading) void reload();
  };

  return (
    <section className="border border-line bg-ivory">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-sand/40"
      >
        {row.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={row.image}
            alt=""
            className="h-14 w-14 shrink-0 object-cover"
          />
        ) : (
          <span className="h-14 w-14 shrink-0 bg-sand" />
        )}

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold">
            {row.name}
          </span>
          <span className="mt-0.5 block text-[12.5px] text-ink-soft">
            {euro(row.price)}
            {row.type === "variable" ? " · met maten" : " · enkelvoudig"}
            {row.sku ? ` · ${row.sku}` : ""}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {row.status !== "publish" && (
            <span className="font-condensed border border-camel px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-camel">
              {row.status === "draft" ? "Concept" : row.status}
            </span>
          )}
          <span
            className={`font-condensed border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] ${
              row.inStock
                ? "border-forest/40 text-forest"
                : "border-clay/40 text-clay"
            }`}
          >
            {row.inStock ? "Voorraad" : "Uitverkocht"}
          </span>
        </span>
      </button>

      {open && (
        <div className="border-t border-line px-4 py-5">
          {loading && !product && (
            <p className="text-[13px] text-ink-soft">Ophalen uit WooCommerce…</p>
          )}
          {loadError && <Notice tone="warn">{loadError}</Notice>}
          {product && (
            <Editor
              product={product}
              categories={categories}
              onSaved={() => void reload()}
            />
          )}
        </div>
      )}
    </section>
  );
}

function Editor({
  product,
  categories,
  onSaved,
}: {
  product: EditableProduct;
  categories: WooCategory[];
  onSaved: () => void;
}) {
  const [name, setName] = useState(product.name);
  const [short, setShort] = useState(product.shortDescription);
  const [description, setDescription] = useState(product.description);
  const [regular, setRegular] = useState(product.regularPrice);
  const [sale, setSale] = useState(product.salePrice);
  const [inStock, setInStock] = useState(product.inStock);
  const [status, setStatus] = useState(product.status);
  const [picked, setPicked] = useState<number[]>(product.categoryIds);
  const [state, setState] = useState<{ ok?: boolean; error?: string; message?: string } | null>(null);
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      setState(
        await saveProduct(product.id, {
          name,
          shortDescription: short,
          description,
          regularPrice: product.type === "variable" ? undefined : regular,
          salePrice: product.type === "variable" ? undefined : sale,
          inStock,
          status: status === "publish" ? "publish" : "draft",
          categoryIds: picked,
        })
      );
      onSaved();
    });

  const copy = () =>
    start(async () => {
      const res = await copyProduct(product.id);
      setState(
        res.error
          ? { error: res.error }
          : {
              ok: true,
              message: `Kopie gemaakt als concept (#${res.data?.id}). Zoek op de naam om hem te openen.`,
            }
      );
    });

  const toggleCategory = (id: number) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((c) => c !== id) : [...current, id]
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
            Naam
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
            Korte omschrijving
          </span>
          <textarea
            value={short}
            onChange={(e) => setShort(e.target.value)}
            rows={2}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
            Omschrijving
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            className={inputClass}
          />
        </label>

        {product.type !== "variable" && (
          <>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                Normale prijs
              </span>
              <input
                value={regular}
                onChange={(e) => setRegular(e.target.value)}
                inputMode="decimal"
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                Actieprijs
              </span>
              <input
                value={sale}
                onChange={(e) => setSale(e.target.value)}
                inputMode="decimal"
                placeholder="leeg = geen actie"
                className={inputClass}
              />
            </label>
          </>
        )}

        <label className="flex items-center gap-2 text-[14px]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
          />
          Op voorraad
        </label>

        <label className="flex items-center gap-2 text-[14px]">
          <input
            type="checkbox"
            checked={status === "publish"}
            onChange={(e) => setStatus(e.target.checked ? "publish" : "draft")}
          />
          Zichtbaar in de winkel
        </label>
      </div>

      <div>
        <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
          Categorieën
        </p>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => {
            const on = picked.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCategory(c.id)}
                aria-pressed={on}
                className={`font-condensed border px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.1em] transition-colors ${
                  on
                    ? "border-navy bg-navy text-ink-invert"
                    : "border-line-strong text-ink-soft"
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <Result state={state} />

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="pill pill-navy disabled:opacity-50"
        >
          {pending ? "Opslaan…" : "Opslaan in WooCommerce"}
        </button>
        <button
          type="button"
          onClick={copy}
          disabled={pending}
          className="pill disabled:opacity-50"
        >
          Dupliceer als concept
        </button>
        <a
          href={product.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] underline underline-offset-4"
        >
          Bekijk in de winkel
        </a>
      </div>

      {product.type === "variable" && (
        <SizeTable product={product} onSaved={onSaved} />
      )}
    </div>
  );
}

/**
 * The sizes, each saved on its own.
 *
 * This is the edit a shop makes most and the one that used to mean
 * opening WordPress: a size sells out, and the archive has to stop
 * offering it. Filling in a number switches WooCommerce to counting
 * units, so the next paid order takes it down without anyone watching.
 */
function SizeTable({
  product,
  onSaved,
}: {
  product: EditableProduct;
  onSaved: () => void;
}) {
  const [newSize, setNewSize] = useState("");
  const [state, setState] = useState<{ ok?: boolean; error?: string; message?: string } | null>(null);
  const [pending, start] = useTransition();

  const add = () =>
    start(async () => {
      setState(await addSize(product.id, newSize));
      setNewSize("");
      onSaved();
    });

  return (
    <div className="border-t border-line pt-5">
      <p className="mb-3 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
        Maten · {product.variations.length}
      </p>

      <div className="flex flex-col gap-2">
        {product.variations.map((v) => (
          <SizeRow key={v.id} productId={product.id} variation={v} onSaved={onSaved} />
        ))}
        {product.variations.length === 0 && (
          <Notice tone="warn">
            Dit product staat als variabel ingesteld maar heeft geen maten. Zo
            kan niemand het kopen. Voeg hieronder een maat toe.
          </Notice>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
            Maat toevoegen
          </span>
          <input
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            placeholder="bijv. 43 of XL"
            className={`${inputClass} w-40`}
          />
        </label>
        <button
          type="button"
          onClick={add}
          disabled={pending || !newSize.trim()}
          className="pill disabled:opacity-50"
        >
          Toevoegen
        </button>
      </div>

      <div className="mt-3">
        <Result state={state} />
      </div>
    </div>
  );
}

function SizeRow({
  productId,
  variation,
  onSaved,
}: {
  productId: number;
  variation: EditableProduct["variations"][number];
  onSaved: () => void;
}) {
  const [regular, setRegular] = useState(variation.regularPrice);
  const [sale, setSale] = useState(variation.salePrice);
  const [quantity, setQuantity] = useState(
    variation.manageStock && variation.quantity !== null
      ? String(variation.quantity)
      : ""
  );
  const [state, setState] = useState<{ ok?: boolean; error?: string; message?: string } | null>(null);
  const [pending, start] = useTransition();

  const write = (patch: Parameters<typeof saveSize>[2]) =>
    start(async () => {
      setState(await saveSize(productId, variation.id, patch));
      onSaved();
    });

  return (
    <div className="flex flex-wrap items-end gap-2 border border-line-strong bg-bone px-3 py-2.5">
      <span className="font-condensed tabular w-12 shrink-0 text-[15px] font-bold">
        {variation.size || "?"}
      </span>

      <label className="flex flex-col gap-0.5">
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
          Prijs
        </span>
        <input
          value={regular}
          onChange={(e) => setRegular(e.target.value)}
          inputMode="decimal"
          className={`${inputClass} w-24 py-1.5`}
        />
      </label>

      <label className="flex flex-col gap-0.5">
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
          Actie
        </span>
        <input
          value={sale}
          onChange={(e) => setSale(e.target.value)}
          inputMode="decimal"
          className={`${inputClass} w-24 py-1.5`}
        />
      </label>

      <label className="flex flex-col gap-0.5">
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
          Aantal
        </span>
        <input
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          inputMode="numeric"
          placeholder="niet tellen"
          className={`${inputClass} w-28 py-1.5`}
        />
      </label>

      <button
        type="button"
        onClick={() =>
          write({
            regularPrice: regular,
            salePrice: sale,
            quantity: quantity.trim() === "" ? null : Number(quantity),
          })
        }
        disabled={pending}
        className="pill py-1.5 text-[11px] disabled:opacity-50"
      >
        Opslaan
      </button>

      <button
        type="button"
        onClick={() => write({ inStock: !variation.inStock })}
        disabled={pending}
        className={`pill py-1.5 text-[11px] disabled:opacity-50 ${
          variation.inStock ? "" : "pill-navy"
        }`}
      >
        {variation.inStock ? "Uitverkocht zetten" : "Op voorraad zetten"}
      </button>

      <span
        className={`font-condensed ml-auto shrink-0 border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] ${
          variation.inStock
            ? "border-forest/40 text-forest"
            : "border-clay/40 text-clay"
        }`}
      >
        {variation.inStock
          ? variation.manageStock && variation.quantity !== null
            ? `${variation.quantity} stuks`
            : "Voorraad"
          : "Uitverkocht"}
      </span>

      {state?.error && (
        <p className="w-full text-[12px] text-clay">{state.error}</p>
      )}
    </div>
  );
}
