"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { dealConfig, getDiscountPercentage, type Product } from "@/data/products";
import { siteConfig } from "@/data/site";
import { formatPrice, useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { Section, SectionHeader } from "@/components/Section";
import {
  CheckIcon,
  GiftIcon,
  MinusIcon,
  PlusIcon,
  ReturnIcon,
  ShieldIcon,
  TruckIcon,
  WhatsAppIcon,
} from "@/components/Icons";

const accordion = [
  {
    title: "Beschrijving",
    body: "Premium kwaliteit, geselecteerd door HOODFASH. Elk item wordt gecontroleerd op afwerking en pasvorm voordat het naar je onderweg gaat. Hoogwaardige materialen, strakke stiksels en een silhouet dat blijft zitten zoals het hoort.",
  },
  {
    title: "Maat & pasvorm",
    body: "Valt regular fit. Twijfel je tussen twee maten? Neem dan de grotere maat voor een relaxte pasvorm. Bekijk de maattabel voor de exacte borst- en lengtematen per maat.",
  },
  {
    title: "Verzending & retour",
    body: "Voor 17:00 besteld, binnen 1 à 2 werkdagen in huis. Gratis verzending vanaf € 100. Je hebt 14 dagen retourrecht — niet goed, geld terug.",
  },
];

const usps = [
  { Icon: TruckIcon, label: "Binnen 2 werkdagen in huis" },
  { Icon: ShieldIcon, label: "Veilig betalen met iDEAL" },
  { Icon: ReturnIcon, label: "14 dagen retourrecht" },
];

interface ProductDetailProps {
  product: Product;
  related: Product[];
}

export function ProductDetail({ product, related }: ProductDetailProps) {
  const { add } = useCart();
  const frameRef = useRef<HTMLDivElement>(null);

  const images = product.gallery.length > 0 ? product.gallery : [product.image];
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);

  const discount = getDiscountPercentage(product);
  const price = product.salePrice ?? product.regularPrice;
  const onSale = product.salePrice !== null;

  const handleAdd = () => {
    if (!size) {
      setError(true);
      return;
    }
    const rect = frameRef.current?.getBoundingClientRect() ?? null;
    for (let i = 0; i < quantity; i++) {
      add(product, size, i === 0 ? rect : null);
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <main>
      <div
        className="mx-auto w-full max-w-[1600px] pt-8"
        style={{ paddingInline: "var(--gut)" }}
      >
        <nav aria-label="Kruimelpad" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-ink-muted">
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
            <li className="text-ink">{product.brand}</li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[calc(var(--hdr-stack)+24px)] lg:self-start">
            <motion.div
              ref={frameRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-[4/5] overflow-hidden bg-sand"
            >
              <Image
                src={images[active]}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                priority
                className="object-cover"
                unoptimized
              />
              {discount !== null && discount > 0 && (
                <span className="absolute left-4 top-4 bg-navy px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-ink-invert">
                  −{discount}% korting
                </span>
              )}
            </motion.div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto hide-scrollbar">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Afbeelding ${i + 1} tonen`}
                    aria-current={i === active}
                    className={`relative aspect-[4/5] w-20 shrink-0 overflow-hidden border bg-sand transition-colors duration-300 ${
                      i === active ? "border-navy" : "border-transparent"
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col pb-16">
            <p className="eyebrow">{product.brand}</p>
            <h1 className="h-display mt-3 text-[clamp(26px,3.6vw,44px)]">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              {onSale && (
                <span className="tabular text-[16px] text-ink-muted line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
              <span
                className={`tabular text-[26px] font-medium ${onSale ? "text-clay" : "text-ink"}`}
              >
                {formatPrice(price)}
              </span>
              {onSale && (
                <span className="text-[12px] uppercase tracking-[0.2em] text-forest">
                  Je bespaart {formatPrice(product.regularPrice - price)}
                </span>
              )}
            </div>

            {/* 4=3 callout */}
            <div className="mt-8 flex items-start gap-4 border border-camel bg-camel-pale px-5 py-4">
              <GiftIcon className="mt-0.5 h-6 w-6 shrink-0 text-camel" />
              <div>
                <p className="text-[12px] uppercase tracking-[0.2em] text-ink">
                  {dealConfig.buyQuantity} halen = {dealConfig.payQuantity}{" "}
                  betalen
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                  Koop 4 artikelen en betaal er 3 — het goedkoopste artikel is
                  gratis. Geldt op de hele collectie.
                </p>
              </div>
            </div>

            {/* Sizes */}
            <fieldset className="mt-9">
              <legend className="eyebrow mb-4">
                Kies je maat
                {error && (
                  <span className="ml-3 normal-case tracking-normal text-clay">
                    Selecteer eerst een maat
                  </span>
                )}
              </legend>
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
              <Link
                href="/maattabel"
                className="nav-link mt-4 inline-block text-[10.5px] uppercase tracking-[0.22em] text-ink-muted"
              >
                Bekijk de maattabel
              </Link>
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

            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] text-ink-soft transition-colors duration-300 hover:text-forest"
            >
              <WhatsAppIcon className="h-4 w-4 text-forest-soft" />
              Vraag over dit item? App ons
            </a>

            <ul className="mt-9 flex flex-col gap-3 border-t border-line pt-7">
              {usps.map(({ Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-3 text-[13px] text-ink-soft"
                >
                  <Icon className="h-5 w-5 shrink-0 text-forest" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-9 border-t border-line">
              {accordion.map((item) => (
                <details key={item.title} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11.5px] uppercase tracking-[0.22em] [&::-webkit-details-marker]:hidden">
                    {item.title}
                    <PlusIcon className="h-4 w-4 shrink-0 transition-transform duration-500 group-open:rotate-45" />
                  </summary>
                  <p className="pb-6 text-[14px] leading-relaxed text-ink-soft">
                    {item.body}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <Section tone="ivory">
          <SectionHeader
            eyebrow="Meer van dit kaliber"
            title="Misschien ook interessant"
            href="/collectie"
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {related.map((item, i) => (
              <ProductCard key={item.id} product={item} index={i} />
            ))}
          </div>
        </Section>
      )}
    </main>
  );
}
