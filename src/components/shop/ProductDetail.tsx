"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  dealConfig,
  getDiscountPercentage,
  products as bundled,
  type Product,
} from "@/data/products";
import { dealGroups, freeShippingFrom, siteConfig } from "@/data/site";
import { formatPrice, useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { Section, SectionHeader } from "@/components/Section";
import { Trustpilot } from "@/components/home/Trustpilot";
import { TrustpilotBadge } from "@/components/TrustpilotBadge";
import { CountdownUnits } from "@/components/CountdownBar";
import { StockAlert } from "./StockAlert";
import { fullSizeRun } from "@/data/sizeRuns";
import { QualitySection } from "@/components/home/QualitySection";
import { SizeAdvisor } from "@/components/shop/SizeAdvisor";
import { slugifyCategory } from "@/data/sizeAdvice";
import type { SizeChart } from "@/lib/content";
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

/** The brand marks the live shop puts under its add-to-cart button. */
const BADGES = [
  { src: siteConfig.idealMark, alt: "iDEAL", label: "Veilig betalen met iDEAL" },
  { src: siteConfig.postnlMark, alt: "PostNL", label: "Verzonden met track & trace" },
];

/** Payment is already covered by the badge above, so the last cell sells quality. */
const TRUST = [
  {
    Icon: TruckIcon,
    title: "Binnen 2 werkdagen in huis",
    text: "Track & trace via e-mail",
  },
  {
    Icon: ReturnIcon,
    title: "14 dagen retourrecht",
    text: "Niet goed? Gewoon terugsturen",
  },
  {
    Icon: ChatIcon,
    title: "24/7 WhatsApp support",
    text: "Direct antwoord op je vragen",
  },
  {
    Icon: ShieldIcon,
    title: "Met de hand gecontroleerd",
    text: "Premium kwaliteit, geen dropshipping",
  },
];

/** Four products per page keeps the dash count stable across breakpoints. */
const BESTSELLER_PAGE_SIZE = 4;
const BESTSELLER_MAX = 12;
const AUTOPLAY_MS = 4000;

const SHIPPING_BULLETS = [
  "Binnen 2 werkdagen in huis.",
  "Track & trace via e-mail.",
  `Gratis verzending vanaf € ${freeShippingFrom}.`,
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

/** Frosted previous / next, centred on the gallery frame. */
function GalleryArrows({
  active,
  count,
  goTo,
}: {
  active: number;
  count: number;
  goTo: (index: number) => void;
}) {
  if (count < 2) return null;
  // Wrapping keeps both arrows live at the ends, so neither ever disappears
  // mid-browse and leaves you wondering whether it is broken.
  const step = (delta: number) => goTo((active + delta + count) % count);

  return (
    <>
      <button
        type="button"
        onClick={() => step(-1)}
        aria-label="Vorige afbeelding"
        className="glass-arrow absolute left-3 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:left-4 sm:h-12 sm:w-12"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        aria-label="Volgende afbeelding"
        className="glass-arrow absolute right-3 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:right-4 sm:h-12 sm:w-12"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </>
  );
}

interface ProductDetailProps {
  product: Product;
  related: Product[];
  /** The live catalogue; falls back to the bundled one when absent. */
  catalogue?: Product[];
  /** Resolved server-side: product override first, then its category. */
  sizeChart?: SizeChart | null;
}

export function ProductDetail({
  product,
  related,
  catalogue,
  sizeChart,
}: ProductDetailProps) {
  const { add } = useCart();

  const desktopFrameRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [notifySize, setNotifySize] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);

  // Most products carry a single image, so the rail is topped up with shots
  // from the same brand or category to keep it looking deliberate.
  /**
   * This product's own photos, and nothing else.
   *
   * The gallery used to pad itself up to five shots with pictures of other
   * products from the same brand or category, to make thin listings look
   * fuller. Against the live catalogue that is simply wrong: a Canada Goose
   * page showed a different Canada Goose jacket and read as the item you
   * were about to buy. One real photo beats five with four lies in them.
   */
  const images = useMemo(
    () => [...new Set([product.image, ...product.gallery].filter(Boolean))],
    [product]
  );

  const categorySlugs = useMemo(
    () => product.categories.map(slugifyCategory),
    [product.categories]
  );

  const specCategory =
    product.categories.find((c) => !MERCH_TAGS.has(c)) ?? product.categories[0];

  const sizeRun = useMemo(() => fullSizeRun(product), [product]);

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
                  <span className="font-condensed absolute left-4 top-4 z-10 bg-camel px-2 py-1 text-[9.5px] font-bold uppercase leading-none tracking-[0.1em] text-ink">
                    Cyber December
                  </span>
                )}

                {counter}

                <GalleryArrows
                  active={active}
                  count={images.length}
                  goTo={goTo}
                />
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
                  <span className="font-condensed absolute left-3 top-3 z-10 bg-camel px-2 py-1 text-[9.5px] font-bold uppercase leading-none tracking-[0.1em] text-ink">
                    Cyber December
                  </span>
                )}
                {counter}

                <GalleryArrows
                  active={active}
                  count={images.length}
                  goTo={goTo}
                />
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
            {/* The same rating bar as the hero and De Heeren Amsterdam */}
            <TrustpilotBadge size="xs" full className="mb-6 self-start" />

            <p className="eyebrow">{product.brand}</p>
            <h1 className="h-display mt-3 text-[clamp(26px,3.6vw,46px)] font-bold">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              {onSale && (
                <span className="tabular text-[16px] text-ink-muted line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
              <span
                className={`price text-[30px] font-bold ${onSale ? "text-clay" : "text-ink"}`}
              >
                {formatPrice(price)}
              </span>
              {onSale && (
                <span className="text-[12px] uppercase tracking-[0.18em] text-forest">
                  Je bespaart {formatPrice(product.regularPrice - price)}
                </span>
              )}
            </div>

            {/* Sizes */}
            <fieldset className="mt-9">
              <legend className="sr-only">Maat kiezen</legend>
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="font-condensed text-[12px] font-bold uppercase tracking-[0.2em] text-ink">
                  Maat
                  <span className="ml-3 font-medium normal-case tracking-normal text-ink-soft">
                    {size ?? "Kies een optie"}
                  </span>
                </span>
                <SizeAdvisor
                  categorySlugs={categorySlugs}
                  chart={sizeChart}
                  onPick={(advised) => {
                    if (product.sizes.includes(advised)) {
                      setSize(advised);
                      setError(false);
                    }
                  }}
                />
              </div>

              {/* The whole run, as the live shop shows it: what is gone stays
                  on screen with a way to be told when it returns. */}
              <div className="flex flex-wrap gap-2">
                {sizeRun.map((s) => {
                  const available = product.inStock && product.sizes.includes(s);
                  const selected = size === s;
                  const notifying = notifySize === s;

                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={available ? selected : undefined}
                      aria-expanded={available ? undefined : notifying}
                      onClick={() => {
                        if (available) {
                          setSize(s);
                          setError(false);
                          setNotifySize(null);
                          return;
                        }
                        setNotifySize(notifying ? null : s);
                      }}
                      className={`tabular font-condensed flex min-w-14 flex-col items-center justify-center gap-0.5 border px-4 py-2.5 text-[14px] font-bold transition-colors duration-300 ${
                        !available
                          ? `bg-sand text-ink-muted ${
                              notifying ? "border-navy" : "border-line"
                            }`
                          : selected
                            ? "border-navy bg-navy text-ink-invert"
                            : error
                              ? "border-clay"
                              : "border-line-strong hover:border-navy"
                      }`}
                    >
                      {s}
                      {!available && (
                        <span className="text-[9.5px] font-medium uppercase tracking-[0.06em]">
                          Mail mij
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {error && (
                <p role="alert" className="mt-3 text-[13px] text-clay">
                  Kies eerst een maat
                </p>
              )}
            </fieldset>

            {/* Opened by a size that is gone, or standing open when the whole
                item is sold out. */}
            {(notifySize || !product.inStock) && (
              <StockAlert
                key={notifySize ?? "all"}
                slug={product.slug}
                size={notifySize}
                onClose={notifySize ? () => setNotifySize(null) : undefined}
              />
            )}

            {/* Quantity and add sit on one row and match in height */}
            <div
              className={`mt-8 flex items-stretch gap-3 ${
                product.inStock ? "" : "hidden"
              }`}
            >
              <div className="flex w-[104px] shrink-0 items-center justify-between border border-line-strong sm:w-[124px]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Aantal verlagen"
                  className="flex h-full w-11 items-center justify-center transition-colors duration-300 hover:text-forest"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span
                  aria-live="polite"
                  className="tabular min-w-5 text-center text-[14px]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Aantal verhogen"
                  className="flex h-full w-11 items-center justify-center transition-colors duration-300 hover:text-forest"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
                className="btn-block min-h-14 flex-1"
              >
                {!product.inStock ? (
                  "Uitverkocht"
                ) : added ? (
                  <>
                    <CheckIcon className="relative z-[2] h-4 w-4" />
                    <span className="relative z-[2]">Toegevoegd</span>
                  </>
                ) : (
                  <span className="relative z-[2]">In winkelwagen</span>
                )}
              </button>
            </div>

            {/* The campaign strip sits right under the button, exactly where
                the live product page puts it */}
            <div className="mt-4 flex flex-nowrap items-center gap-x-2.5 overflow-hidden whitespace-nowrap border border-camel bg-camel px-3.5 py-2.5 sm:gap-x-4">
              <span
                className="h-display shrink-0 font-bold text-ink"
                style={{ fontSize: "clamp(12px, 3.2vw, 16px)" }}
              >
                Cyber December sale
              </span>
              <span
                className="font-condensed shrink-0 font-semibold text-ink/70"
                style={{ fontSize: "clamp(10px, 2.6vw, 13px)" }}
              >
                eindigt over
              </span>
              <CountdownUnits variant="inline" tone="onNeon" />
            </div>

            {/* The shop's own payment and carrier marks */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              {BADGES.map((badge) => (
                <div
                  key={badge.alt}
                  className="flex items-center gap-3 border border-line-strong bg-ivory px-3.5 py-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={badge.src}
                    alt={badge.alt}
                    className="h-7 w-auto shrink-0 object-contain"
                  />
                  <p className="text-[11px] leading-snug text-ink">
                    {badge.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-px bg-[color:var(--color-line)]">
              {TRUST.map(({ Icon, title, text }) => (
                <div key={title} className="bg-ivory px-3.5 py-4">
                  <Icon className="h-5 w-5 text-forest" />
                  <p className="mt-2.5 text-[11.5px] font-medium leading-snug text-ink">
                    {title}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                    {text}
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

            {/* The deal sits under the accordion and stays compact: buying
                comes first on the page, this is a reminder, not the offer. */}
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 border border-camel bg-camel-pale px-4 py-3">
              <GiftIcon className="h-5 w-5 shrink-0 text-camel" />
              <p className="min-w-0 flex-1 text-[12.5px] leading-snug text-ink-soft">
                <span className="font-condensed font-bold uppercase tracking-[0.14em] text-ink">
                  {dealConfig.buyQuantity} halen = {dealConfig.payQuantity}{" "}
                  betalen
                </span>{" "}
                — het goedkoopste artikel gaat er automatisch af.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <BestsellerGrid
        product={product}
        related={related}
        catalogue={catalogue}
      />

      <Trustpilot compact tone="ivory" />

      <QualitySection tone="bone" />
    </>
  );
}

/** "Ontdek onze bestsellers", filterable by the same segments as the homepage. */
function BestsellerGrid({
  product,
  related,
  catalogue,
}: ProductDetailProps) {
  const pool = catalogue ?? bundled;
  const defaultGroup = useMemo(() => {
    const match = dealGroups.find(
      (g) => g.matches.length > 0 && inGroup(product, g.matches)
    );
    return match?.slug ?? "alle";
  }, [product]);

  const [group, setGroup] = useState(defaultGroup);
  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const resumeTimer = useRef<number | null>(null);
  const reduced = useReducedMotion();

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

    return pool
      .filter((p) => p.id !== product.id && p.inStock && inGroup(p, matches))
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, BESTSELLER_MAX);
  }, [group, product.id, relatedIds, pool]);

  const pages = useMemo(
    () =>
      Array.from(
        { length: Math.ceil(matching.length / BESTSELLER_PAGE_SIZE) },
        (_, i) =>
          matching.slice(
            i * BESTSELLER_PAGE_SIZE,
            i * BESTSELLER_PAGE_SIZE + BESTSELLER_PAGE_SIZE
          )
      ),
    [matching]
  );

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.clientWidth === 0) return;
      setPage(Math.round(el.scrollLeft / el.clientWidth));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Autoplay reads the live scroll position, so it picks up wherever the
  // reader left off instead of yanking the track back.
  useEffect(() => {
    if (reduced || hovered || held || pages.length <= 1) return;
    const id = window.setInterval(() => {
      const el = trackRef.current;
      if (!el || el.clientWidth === 0) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % pages.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduced, hovered, held, pages.length]);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    []
  );

  /** A touch or drag holds autoplay off for a while rather than forever. */
  const holdAutoplay = useCallback(() => {
    setHeld(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setHeld(false), 6000);
  }, []);

  const goTo = useCallback((index: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  }, []);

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
              onClick={() => {
                setGroup(g.slug);
                trackRef.current?.scrollTo({ left: 0 });
              }}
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
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setHovered(true)}
        onBlurCapture={() => setHovered(false)}
      >
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Bestsellers"
          onTouchStart={holdAutoplay}
          onPointerDown={holdAutoplay}
          className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {pages.map((chunk, pageIndex) => (
            <div
              key={`${group}-${pageIndex}`}
              role="group"
              aria-label={`Pagina ${pageIndex + 1} van ${pages.length}`}
              className="w-full shrink-0 snap-start"
            >
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 lg:gap-x-8">
                {chunk.map((item, i) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    index={i}
                    reveal={false}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {pages.length > 1 && (
          <div className="mt-7 flex items-center gap-4 md:justify-between">
            <div className="flex items-center gap-2">
              {pages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    holdAutoplay();
                    goTo(i);
                  }}
                  aria-label={`Ga naar pagina ${i + 1}`}
                  aria-current={i === page}
                  className="flex h-11 items-center"
                >
                  <span
                    className={`block h-[3px] transition-[width,background-color] duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] ${
                      i === page ? "w-10 bg-navy" : "w-5 bg-line-strong"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex shrink-0 gap-2">
              <ArrowButton
                direction="prev"
                disabled={page === 0}
                onClick={() => {
                  holdAutoplay();
                  step(-1);
                }}
              />
              <ArrowButton
                direction="next"
                disabled={page >= pages.length - 1}
                onClick={() => {
                  holdAutoplay();
                  step(1);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={
        direction === "prev" ? "Vorige bestsellers" : "Volgende bestsellers"
      }
      className="flex h-11 w-11 items-center justify-center border border-line-strong transition-colors duration-500 hover:bg-navy hover:text-ink-invert disabled:pointer-events-none disabled:opacity-30"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
