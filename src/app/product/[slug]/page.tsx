"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import {
  getProductBySlug,
  products,
  getDiscountPercentage,
} from "@/data/products";

const sizes = ["S", "M", "L", "XL", "XXL"];

const accordionItems = [
  {
    title: "Beschrijving",
    content:
      "Premium kwaliteit streetwear, geselecteerd door HOODFASH. Elk item wordt zorgvuldig gecontroleerd op authenticiteit en kwaliteit voordat het naar je wordt verzonden. Materiaal: hoogwaardig katoen/polyester blend. Pasvorm: regular fit.",
  },
  {
    title: "Maattabel",
    content:
      "S: Borst 96cm, Lengte 68cm | M: Borst 100cm, Lengte 70cm | L: Borst 104cm, Lengte 72cm | XL: Borst 108cm, Lengte 74cm | XXL: Borst 112cm, Lengte 76cm",
  },
  {
    title: "Verzending & Retour",
    content:
      "Gratis verzending vanaf €100. Standaard verzending: 2-3 werkdagen (€4,95). Express verzending: 1 werkdag (€9,95). 14 dagen retourrecht. Retourzending is gratis bij omruiling.",
  },
];

function StarRating({ rating = 4.8 }: { rating?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-4 h-4 ${
              star <= Math.floor(rating)
                ? "text-amber-400"
                : star - 0.5 <= rating
                ? "text-amber-400"
                : "text-hf-border"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-sm text-hf-text-muted">(258 reviews)</span>
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);
  const [addedToCart, setAddedToCart] = useState(false);

  if (!product) {
    return (
      <>
        <AnnouncementBar />
        <Header />
        <div className="min-h-screen bg-hf-bg flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-heading text-3xl font-bold text-hf-text mb-4">
              Product niet gevonden
            </h1>
            <Link
              href="/collectie"
              className="text-hf-accent hover:underline font-medium"
            >
              Terug naar collectie
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const allImages = [product.image, ...product.gallery];
  const discount = getDiscountPercentage(product);
  const related = products
    .filter((p) => p.id !== product.id && p.brand === product.brand)
    .slice(0, 4);

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-hf-bg">
        {/* Breadcrumb */}
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-12 py-4">
          <nav className="flex items-center gap-2 text-sm text-hf-text-muted">
            <Link
              href="/"
              className="hover:text-hf-text transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href="/collectie"
              className="hover:text-hf-text transition-colors"
            >
              Collectie
            </Link>
            <span>/</span>
            <span className="text-hf-text-secondary truncate">
              {product.name}
            </span>
          </nav>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-12 pb-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-hf-bg-soft mb-4">
                <Image
                  src={allImages[selectedImage]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />

                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {discount && (
                    <span className="bg-hf-accent text-white text-sm font-bold px-3 py-1.5 rounded-full">
                      -{discount}%
                    </span>
                  )}
                  <span className="bg-hf-dark text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse-glow">
                    4 = 3 DEAL
                  </span>
                </div>

                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setSelectedImage((prev) =>
                          prev === 0 ? allImages.length - 1 : prev - 1
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                      aria-label="Vorige afbeelding"
                    >
                      <svg
                        className="w-5 h-5 text-hf-text"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 19.5 8.25 12l7.5-7.5"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() =>
                        setSelectedImage((prev) =>
                          prev === allImages.length - 1 ? 0 : prev + 1
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                      aria-label="Volgende afbeelding"
                    >
                      <svg
                        className="w-5 h-5 text-hf-text"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m8.25 4.5 7.5 7.5-7.5 7.5"
                        />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {allImages.length > 1 && (
                <div className="flex gap-3">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        i === selectedImage
                          ? "border-hf-accent"
                          : "border-hf-border opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col"
            >
              <span className="text-xs text-hf-accent font-heading font-bold tracking-[0.3em] mb-2 uppercase">
                {product.brand}
              </span>
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-hf-text tracking-tight mb-3">
                {product.name}
              </h1>

              <div className="mb-5">
                <StarRating />
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                {product.salePrice ? (
                  <>
                    <span className="font-heading text-3xl font-bold text-hf-accent">
                      &euro;{product.salePrice.toFixed(2).replace(".", ",")}
                    </span>
                    <span className="text-lg text-hf-text-muted line-through">
                      &euro;
                      {product.regularPrice.toFixed(2).replace(".", ",")}
                    </span>
                    {discount && (
                      <span className="bg-hf-accent/10 text-hf-accent text-xs font-bold px-3 py-1 rounded-full">
                        -{discount}% KORTING
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-heading text-3xl font-bold text-hf-text">
                    &euro;
                    {product.regularPrice.toFixed(2).replace(".", ",")}
                  </span>
                )}
              </div>

              {/* Deal Banner Mini */}
              <div className="bg-hf-bg-soft border border-hf-border rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-hf-accent/10 rounded-full flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5 text-hf-accent"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 6h.008v.008H6V6Z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-heading font-bold text-hf-text tracking-wider">
                      4 HALEN = 3 BETALEN
                    </p>
                    <p className="text-xs text-hf-text-muted">
                      Voeg 4 items toe, het goedkoopste is gratis!
                    </p>
                  </div>
                </div>
              </div>

              {/* Size Selector */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-heading font-bold text-hf-text tracking-wider">
                    MAAT
                  </span>
                  <button className="text-xs text-hf-text-muted hover:text-hf-text transition-colors underline">
                    Maattabel
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[52px] h-12 rounded-full border text-sm font-heading font-bold tracking-wider transition-all ${
                        selectedSize === size
                          ? "bg-hf-text text-white border-hf-text"
                          : "bg-hf-bg text-hf-text-secondary border-hf-border hover:border-hf-text hover:text-hf-text"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex gap-3 mb-8">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  className={`flex-1 py-4 rounded-full font-heading text-sm font-bold tracking-wider transition-all duration-300 ${
                    addedToCart
                      ? "bg-hf-success text-white"
                      : "bg-hf-text text-white hover:bg-hf-accent"
                  }`}
                >
                  {addedToCart ? "TOEGEVOEGD!" : "IN WINKELWAGEN"}
                </motion.button>
                <button
                  className="w-14 h-14 rounded-full border border-hf-border flex items-center justify-center hover:bg-hf-bg-soft transition-colors group"
                  aria-label="Toevoegen aan verlanglijst"
                >
                  <svg
                    className="w-5 h-5 text-hf-text-muted group-hover:text-hf-accent transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                    />
                  </svg>
                </button>
              </div>

              {/* Trust Features */}
              <div className="space-y-3 py-6 border-t border-hf-border">
                {[
                  {
                    icon: (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0H21M3.375 14.25h-.375a3 3 0 0 1-3-3V8.25m10.5-5.625a7.5 7.5 0 0 0 0 15m0-15a7.5 7.5 0 0 1 0 15m0-15V3"
                      />
                    ),
                    text: "Gratis verzending vanaf €100",
                  },
                  {
                    icon: (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
                      />
                    ),
                    text: "14 dagen retourrecht",
                  },
                  {
                    icon: (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
                      />
                    ),
                    text: "Veilig betalen met iDEAL",
                  },
                  {
                    icon: (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
                      />
                    ),
                    text: "Binnen 2 werkdagen bezorgd",
                  },
                ].map((f) => (
                  <div key={f.text} className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5 text-hf-text-muted shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      {f.icon}
                    </svg>
                    <span className="text-sm text-hf-text-secondary">
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Accordion */}
          <div className="mt-12 max-w-3xl border-t border-hf-border">
            {accordionItems.map((item, i) => (
              <div key={i} className="border-b border-hf-border">
                <button
                  onClick={() =>
                    setOpenAccordion(openAccordion === i ? null : i)
                  }
                  className="w-full flex items-center justify-between py-5 text-left"
                >
                  <span className="font-heading text-sm font-bold tracking-wider text-hf-text uppercase">
                    {item.title}
                  </span>
                  <motion.svg
                    animate={{ rotate: openAccordion === i ? 180 : 0 }}
                    className="w-5 h-5 text-hf-text-muted"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m19.5 8.25-7.5 7.5-7.5-7.5"
                    />
                  </motion.svg>
                </button>
                <AnimatePresence>
                  {openAccordion === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-hf-text-secondary leading-relaxed">
                        {item.content}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-16 md:mt-24"
            >
              <div className="flex items-end justify-between mb-8">
                <div>
                  <span className="font-display text-sm italic text-hf-text-muted block mb-1">
                    Meer ontdekken
                  </span>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-hf-text tracking-tight uppercase">
                    MEER VAN {product.brand.toUpperCase()}
                  </h2>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {related.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
