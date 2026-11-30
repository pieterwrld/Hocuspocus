"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products, categories } from "@/data/products";

const sortOptions = [
  { label: "Nieuwste", value: "newest" },
  { label: "Prijs: laag → hoog", value: "price-asc" },
  { label: "Prijs: hoog → laag", value: "price-desc" },
  { label: "Korting", value: "discount" },
];

export default function CollectiePage() {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [sort, setSort] = useState("newest");

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCat) {
      result = result.filter(
        (p) =>
          p.categories.some((c) =>
            c.toLowerCase().includes(selectedCat.replace(/-/g, " "))
          ) || (selectedCat === "sale" && p.salePrice !== null)
      );
    }
    switch (sort) {
      case "price-asc":
        result.sort(
          (a, b) =>
            (a.salePrice ?? a.regularPrice) - (b.salePrice ?? b.regularPrice)
        );
        break;
      case "price-desc":
        result.sort(
          (a, b) =>
            (b.salePrice ?? b.regularPrice) - (a.salePrice ?? a.regularPrice)
        );
        break;
      case "discount":
        result.sort((a, b) => {
          const dA = a.salePrice
            ? (a.regularPrice - a.salePrice) / a.regularPrice
            : 0;
          const dB = b.salePrice
            ? (b.regularPrice - b.salePrice) / b.regularPrice
            : 0;
          return dB - dA;
        });
        break;
    }
    return result;
  }, [selectedCat, sort]);

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-hf-bg">
        {/* Page Header */}
        <div className="relative py-16 md:py-24 bg-hf-bg-soft border-b border-hf-border">
          <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="text-xs text-hf-accent font-medium tracking-[0.3em] mb-2 block font-heading uppercase">
                COLLECTIE
              </span>
              <h1 className="font-heading text-4xl md:text-6xl font-bold text-hf-text tracking-tight uppercase">
                {selectedCat
                  ? categories.find((c) => c.slug === selectedCat)?.name ??
                    selectedCat.toUpperCase()
                  : "ALLE PRODUCTEN"}
              </h1>
              <p className="text-hf-text-muted mt-2">
                {filtered.length} producten
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-12 py-8 md:py-12">
          {/* Filter Bar */}
          <div className="flex items-center justify-between mb-8 gap-4 sticky top-[72px] z-20 bg-hf-bg/95 backdrop-blur-sm py-4 -mx-4 px-4 md:-mx-6 md:px-6 lg:-mx-12 lg:px-12 border-b border-hf-border">
            <div className="flex-1 overflow-x-auto hide-scrollbar">
              <div className="flex gap-2 pb-1">
                <button
                  onClick={() => setSelectedCat(null)}
                  className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-heading font-bold tracking-wider transition-all ${
                    !selectedCat
                      ? "bg-hf-text text-white"
                      : "bg-hf-bg-soft text-hf-text-secondary hover:bg-hf-bg-muted border border-hf-border"
                  }`}
                >
                  ALLE
                </button>
                {categories.slice(0, 8).map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() =>
                      setSelectedCat(
                        cat.slug === selectedCat ? null : cat.slug
                      )
                    }
                    className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-heading font-bold tracking-wider transition-all ${
                      selectedCat === cat.slug
                        ? "bg-hf-accent text-white"
                        : "bg-hf-bg-soft text-hf-text-secondary hover:bg-hf-bg-muted border border-hf-border"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="shrink-0 bg-hf-bg-soft text-hf-text-secondary px-5 py-2.5 rounded-full text-xs font-heading font-bold tracking-wider border border-hf-border focus:ring-0 focus:outline-none cursor-pointer"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Product Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCat ?? "all"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            >
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-24">
              <p className="text-hf-text-muted text-lg">
                Geen producten gevonden in deze categorie.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
