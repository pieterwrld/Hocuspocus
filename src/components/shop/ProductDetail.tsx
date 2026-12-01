"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  dealConfig,
  getDiscountPercentage,
  products,
  type Product,
} from "@/data/products";
import { dealGroups, siteConfig } from "@/data/site";
import { formatPrice, useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { Section, SectionHeader } from "@/components/Section";
import { Trustpilot } from "@/components/home/Trustpilot";
import { QualitySection } from "@/components/home/QualitySection";
import {
  ChatIcon,
  CheckIcon,
  ChevronLeft,
  ChevronRight,
  GiftIcon,
  MinusIcon,
  PlusIcon,
  ReturnIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
  WhatsAppIcon,
} from "@/components/Icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const BESTSELLER_TAG = "BEST VERKOCHT";

/** Labels used for merchandising rather than describing the garment. */
const MERCH_TAGS = new Set([
  "NIEUW",
  "BEST VERKOCHT",
  "-80% SALE",
  "Accessoires",
  "DAMES",
  "Exclusief",
]);

/** A quiet reassurance strip, not a feature block: one line per cell. */
const USPS = [
  { Icon: TruckIcon, label: "Binnen 2 werkdagen thuis" },
  { Icon: ShieldIcon, label: "Veilig betalen met iDEAL" },
  { Icon: ReturnIcon, label: "14 dagen retourrecht" },
  { Icon: ChatIcon, label: "24/7 WhatsApp support" },
];

const SHIPPING_BULLETS = [
  "Binnen 2 werkdagen in huis.",
  "Track & trace via e-mail.",
  "Gratis verzending vanaf € 100.",
  "Veilig en discreet verzonden.",
  "14 dagen retourrecht, niet goed is geld terug.",
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Product categories are coarser than the group slugs, so match on prefix too. */
function inGroup(product: Product, matches: string[]): boolean {
  if (matches.length === 0) return true;
  return product.categories.some((category) => {
    const slug = slugify(category);
    return matches.some(
      (m) => m === slug || m.startsWith(`${slug}-`) || slug.startsWith(`${m}-`)
    );
  });
}

/** Trustpilot renders white stars on green tiles, not bare glyphs. */
function Stars({ size = "h-4 w-4" }: { size?: string }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`flex items-center justify-center bg-trustpilot ${size}`}
        >
          <StarIcon className="h-[72%] w-[72%] text-ivory" />
        </span>
      ))}
    </span>
  );
}

interface ProductDetailProps {
  product: Product;
  related: Product[];
}

export function ProductDetail({ product, related }: ProductDetailProps) {
  const { add } = useCart();

  const desktopFrameRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);

  // Most products carry a single image, so the rail is topped up with shots
  // from the same brand or category to keep it looking deliberate.
  const images = useMemo(() => {
    const list = [product.image, ...product.gallery].filter(Boolean);
    const seen = new Set(list);
    const pool = products.filter(
      (p) =>
        p.id !== product.id &&
        (p.brand === product.brand ||
          p.categories.some((c) => product.categories.includes(c)))
    );
    for (const p of pool) {
      if (list.length >= 5) break;
      if (!seen.has(p.image)) {
        list.push(p.image);
        seen.add(p.image);
      }
    }
    return list;
  }, [product]);

  const specCategory =
    product.categories.find((c) => !MERCH_TAGS.has(c)) ?? product.categories[0];

  const discount = getDiscountPercentage(product);
  const price = product.salePrice ?? product.regularPrice;
  const onSale = product.salePrice !== null;

  const goTo = (index: number) => {
    const next = Math.min(images.length - 1, Math.max(0, index));
    setActive(next);
    const track = mobileTrackRef.current;
    if (track && track.clientWidth > 0) {
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    }
  };

  const syncFromTrack = () => {
    const track = mobileTrackRef.current;
    if (!track || track.clientWidth === 0) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActive(Math.min(images.length - 1, Math.max(0, index)));
  };

  const handleAdd = () => {
    if (!size) {
      setError(true);
      return;
    }
    // Whichever gallery is on screen reports a real size; the hidden one is 0.
    const desktop = desktopFrameRef.current?.getBoundingClientRect();
    const mobile = mobileTrackRef.current?.getBoundingClientRect();
    const rect =
      desktop && desktop.width > 0 ? desktop : mobile && mobile.width > 0 ? mobile : null;

    for (let i = 0; i < quantity; i++) {
      add(product, size, i === 0 ? rect : null);
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  const counter = (
    <span className="tabular absolute bottom-3 right-3 z-10 bg-ivory/90 px-2.5 py-1.5 text-[11px] text-ink backdrop-blur-sm">
      {active + 1} / {images.length}
    </span>
  );

  return (
    <>
      <div
        className="mx-auto w-full max-w-[1600px] pt-8"
        style={{ paddingInline: "var(--gut)" }}
      >
        <nav aria-label="Kruimelpad" className="mb-7">
          <ol className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/collectie" className="hover:text-ink">
                Collectie
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* ---------------- Gallery ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            /* min-w-0 lets this grid item shrink past the thumbnail strip's
               intrinsic width instead of widening the page on mobile. */
            className="min-w-0 lg:sticky lg:top-[calc(var(--hdr-stack)+24px)] lg:self-start"
          >
            {/* Desktop: vertical thumb rail beside one large frame */}
            <div className="hidden gap-4 lg:flex">
              <div className="hide-scrollbar flex max-h-[620px] w-20 shrink-0 flex-col gap-3 overflow-y-auto">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Afbeelding ${i + 1} tonen`}
                    aria-current={i === active ? "true" : undefined}
                    className={`relative aspect-square w-20 shrink-0 overflow-hidden border bg-sand transition-colors duration-300 ${
                      i === active
                        ? "border-navy"
                        : "border-transparent hover:border-line-strong"
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="80px"
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>

              <div
                ref={desktopFrameRef}
                className="relative aspect-[4/5] flex-1 overflow-hidden bg-sand"
              >
                <Image
                  key={images[active]}
                  src={images[active]}
                  alt={product.name}
                  fill
                  sizes="40vw"
                  priority
                  unoptimized
                  className="object-cover"
                />

                {discount !== null && discount > 0 && (
                  <span className="absolute left-4 top-4 z-10 bg-navy px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-ink-invert">
                    {discount}% korting
                  </span>
                )}

                {counter}

                {images.length > 1 && (
                  <div className="absolute bottom-3 left-3 z-10 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => goTo(active - 1)}
                      disabled={active === 0}
                      aria-label="Vorige afbeelding"
                      className="flex h-9 w-9 items-center justify-center bg-ivory/90 text-ink backdrop-blur-sm transition-colors duration-300 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(active + 1)}
                      disabled={active === images.length - 1}
                      aria-label="Volgende afbeelding"
                      className="flex h-9 w-9 items-center justify-center bg-ivory/90 text-ink backdrop-blur-sm transition-colors duration-300 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile: swipe the frames, thumbnails underneath */}
            <div className="lg:hidden">
              <div className="relative">
                <div
                  ref={mobileTrackRef}
                  onScroll={syncFromTrack}
                  className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
                >
                  {images.map((src, i) => (
                    <div
                      key={`${src}-${i}`}
                      className="relative aspect-[4/5] w-full shrink-0 snap-center bg-sand"
                    >
                      <Image
                        src={src}
                        alt={i === 0 ? product.name : ""}
                        fill
                        sizes="100vw"
                        priority={i === 0}
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>

                {discount !== null && discount > 0 && (
                  <span className="absolute left-3 top-3 z-10 bg-navy px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-ink-invert">
                    {discount}% korting
                  </span>
                )}
                {counter}
              </div>

              <div className="hide-scrollbar mt-3 flex gap-2.5 overflow-x-auto">
                {images.map((src, i) => (
                  <button
                    key={`thumb-${src}-${i}`}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Afbeelding ${i + 1} tonen`}
                    aria-current={i === active ? "true" : undefined}
                    className={`relative aspect-square w-16 shrink-0 overflow-hidden border bg-sand transition-colors duration-300 ${
                      i === active ? "border-navy" : "border-transparent"
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="64px"
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ---------------- Details ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE }}
            className="flex min-w-0 flex-col pb-16"
          >
            <a
              href={siteConfig.trustpilotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-6 inline-flex w-fit items-center gap-2.5 transition-opacity duration-300 hover:opacity-70"
            >
              <Stars size="h-3.5 w-3.5" />
              <span className="tabular text-[11px] uppercase tracking-[0.18em] text-ink-soft">
                {siteConfig.trustpilotScore.toString().replace(".", ",")} ·{" "}
                {siteConfig.trustpilotReviews} reviews
              </span>
            </a>

            <p className="eyebrow">{product.brand}</p>
            <h1 className="h-display mt-3 text-[clamp(26px,3.6vw,46px)]">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              {onSale && (
                <span className="tabular text-[16px] text-ink-muted line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
              <span
                className={`tabular text-[28px] font-medium ${onSale ? "text-clay" : "text-ink"}`}
              >
                {formatPrice(price)}
              </span>
              {onSale && (
                <span className="text-[12px] uppercase tracking-[0.18em] text-forest">
                  Je bespaart {formatPrice(product.regularPrice - price)}
                </span>
              )}
            </div>

            {/* 4=3 deal */}
            <div className="mt-8 flex items-start gap-4 border border-camel bg-camel-pale px-5 py-4">
              <GiftIcon className="mt-0.5 h-6 w-6 shrink-0 text-camel" />
              <div>
                <p className="text-[12px] uppercase tracking-[0.2em] text-ink">
                  {dealConfig.buyQuantity} halen = {dealConfig.payQuantity} betalen
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                  Koop 4 artikelen en betaal er maar 3. Het goedkoopste artikel
                  gaat er automatisch af, zonder code.
                </p>
              </div>
            </div>

            {/* Sizes */}
            <fieldset className="mt-9">
              <legend className="sr-only">Maat kiezen</legend>
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <span className="eyebrow">
                  Maat
                  <span className="ml-3 normal-case tracking-normal text-ink-soft">
                    {size ?? "Kies een optie"}
                  </span>
                </span>
                <Link
                  href="/maattabel"
                  className="nav-link shrink-0 text-[10.5px] uppercase tracking-[0.2em] text-ink-muted"
                >
                  Maattabel
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s);
                      setError(false);
                    }}
                    className={`tabular min-w-14 border px-4 py-3 text-[12px] transition-colors duration-300 ${
                      size === s
                        ? "border-navy bg-navy text-ink-invert"
                        : error
                          ? "border-clay"
                          : "border-line-strong hover:border-navy"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {error && (
                <p role="alert" className="mt-3 text-[13px] text-clay">
                  Kies eerst een maat
                </p>
              )}
            </fieldset>

            {/* Quantity + add */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-stretch">
              <div className="flex items-center border border-line-strong">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Aantal verlagen"
                  className="px-4 py-4 transition-colors duration-300 hover:text-forest"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span
                  aria-live="polite"
                  className="tabular w-10 text-center text-[14px]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Aantal verhogen"
                  className="px-4 py-4 transition-colors duration-300 hover:text-forest"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
                className="pill pill-navy flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!product.inStock ? (
                  "Uitverkocht"
                ) : added ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Toegevoegd
                  </>
                ) : (
                  "In winkelwagen"
                )}
              </button>
            </div>

            {/* Compact reassurance strip */}
            <div className="mt-7 grid grid-cols-2 gap-px bg-[color:var(--color-line)]">
              {USPS.map(({ Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 bg-ivory px-3.5 py-3"
                >
                  <Icon className="h-4 w-4 shrink-0 text-forest" />
                  <p className="text-[11.5px] leading-snug text-ink-soft">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2.5 text-[12px] text-ink-soft transition-colors duration-300 hover:text-forest"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0 text-forest-soft" />
              Twijfel je over je maat? Stuur ons een appje.
            </a>

            {/* Accordion */}
            <div className="mt-9 border-t border-line">
              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11.5px] uppercase tracking-[0.22em] [&::-webkit-details-marker]:hidden">
                  Details
                  <PlusIcon className="h-4 w-4 shrink-0 transition-transform duration-500 group-open:rotate-45" />
                </summary>
                <div className="pb-6 text-[14px] leading-relaxed text-ink-soft">
                  <p>
                    Premium kwaliteit, geselecteerd door HOODFASH. Elk item wordt
                    gecontroleerd op afwerking en pasvorm voordat het naar je
                    onderweg gaat.
                  </p>
                  <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[13px]">
                    <dt className="uppercase tracking-[0.16em] text-ink-muted">
                      Merk
                    </dt>
                    <dd>{product.brand}</dd>
                    <dt className="uppercase tracking-[0.16em] text-ink-muted">
                      Categorie
                    </dt>
                    <dd>{specCategory}</dd>
                    <dt className="uppercase tracking-[0.16em] text-ink-muted">
                      Pasvorm
                    </dt>
                    <dd>Regular fit</dd>
                    <dt className="uppercase tracking-[0.16em] text-ink-muted">
                      Maten
                    </dt>
                    <dd className="tabular">{product.sizes.join(", ")}</dd>
                  </dl>
                </div>
              </details>

              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11.5px] uppercase tracking-[0.22em] [&::-webkit-details-marker]:hidden">
                  Maat &amp; pasvorm
                  <PlusIcon className="h-4 w-4 shrink-0 transition-transform duration-500 group-open:rotate-45" />
                </summary>
                <p className="pb-6 text-[14px] leading-relaxed text-ink-soft">
                  De beschikbare maten staan hierboven bij het product. Twijfel je
                  over je maat? Stuur ons een bericht, dan denken we met je mee.
                </p>
              </details>

              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11.5px] uppercase tracking-[0.22em] [&::-webkit-details-marker]:hidden">
                  Verzending &amp; retour
                  <PlusIcon className="h-4 w-4 shrink-0 transition-transform duration-500 group-open:rotate-45" />
                </summary>
                <ul className="flex flex-col gap-2 pb-6">
                  {SHIPPING_BULLETS.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink-soft"
                    >
                      <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-forest" />
                      {line}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </motion.div>
        </div>
      </div>

      <BestsellerGrid product={product} related={related} />

      <Trustpilot compact tone="ivory" />

      <QualitySection tone="bone" />
    </>
  );
}

/** "Ontdek onze bestsellers", filterable by the same segments as the homepage. */
function BestsellerGrid({ product, related }: ProductDetailProps) {
  const defaultGroup = useMemo(() => {
    const match = dealGroups.find(
      (g) => g.matches.length > 0 && inGroup(product, g.matches)
    );
    return match?.slug ?? "alle";
  }, [product]);

  const [group, setGroup] = useState(defaultGroup);

  // Moving to another product resets the segment to that product's own group.
  const [lastId, setLastId] = useState(product.id);
  if (lastId !== product.id) {
    setLastId(product.id);
    setGroup(defaultGroup);
  }

  const relatedIds = useMemo(
    () => new Set(related.map((p) => p.id)),
    [related]
  );

  const matching = useMemo(() => {
    const matches = dealGroups.find((g) => g.slug === group)?.matches ?? [];
    // Closest matches first, then genuine bestsellers, then the rest.
    const rank = (p: Product) =>
      (relatedIds.has(p.id) ? 0 : 2) +
      (p.categories.includes(BESTSELLER_TAG) ? 0 : 1);

    return products
      .filter((p) => p.id !== product.id && p.inStock && inGroup(p, matches))
      .sort((a, b) => rank(a) - rank(b));
  }, [group, product.id, relatedIds]);

  if (matching.length === 0) return null;

  return (
    <Section tone="bone">
      <SectionHeader
        eyebrow="Meer van dit kaliber"
        title="Ontdek onze bestsellers"
        href="/collectie"
      />

      {/* Segments, scrollable to the page edge on mobile */}
      <div
        className="mb-6 hide-scrollbar overflow-x-auto"
        style={{
          marginInline: "calc(var(--gut) * -1)",
          paddingInline: "var(--gut)",
        }}
      >
        <div className="flex w-max min-w-full border border-line-strong">
          {dealGroups.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => setGroup(g.slug)}
              aria-pressed={group === g.slug}
              className={`flex-1 whitespace-nowrap border-r border-line-strong px-5 py-3.5 text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 last:border-r-0 ${
                group === g.slug
                  ? "bg-navy text-ink-invert"
                  : "text-ink hover:bg-sand"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-6 text-[13px] text-ink-muted">
        <strong className="tabular text-[15px] font-semibold text-ink">
          {matching.length}
        </strong>{" "}
        producten
      </p>

      <div
        key={group}
        className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-x-8"
      >
        {matching.slice(0, 8).map((item, i) => (
          <ProductCard key={item.id} product={item} index={i} />
        ))}
      </div>
    </Section>
  );
}
