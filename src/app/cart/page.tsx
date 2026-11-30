"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { products } from "@/data/products";

interface CartItem {
  productId: number;
  name: string;
  brand: string;
  image: string;
  price: number;
  regularPrice: number;
  size: string;
  quantity: number;
}

const initialCart: CartItem[] = [
  {
    productId: products[0].id,
    name: products[0].name,
    brand: products[0].brand,
    image: products[0].image,
    price: products[0].salePrice ?? products[0].regularPrice,
    regularPrice: products[0].regularPrice,
    size: "L",
    quantity: 1,
  },
  {
    productId: products[3].id,
    name: products[3].name,
    brand: products[3].brand,
    image: products[3].image,
    price: products[3].salePrice ?? products[3].regularPrice,
    regularPrice: products[3].regularPrice,
    size: "42",
    quantity: 1,
  },
  {
    productId: products[6].id,
    name: products[6].name,
    brand: products[6].brand,
    image: products[6].image,
    price: products[6].salePrice ?? products[6].regularPrice,
    regularPrice: products[6].regularPrice,
    size: "M",
    quantity: 1,
  },
];

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(initialCart);
  const [couponCode, setCouponCode] = useState("");

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const itemsNeededForDeal = Math.max(0, 4 - totalItems);
  const dealActive = totalItems >= 4;

  const cheapestPrice = dealActive
    ? Math.min(...items.map((i) => i.price))
    : 0;
  const total = subtotal - cheapestPrice;

  const updateQuantity = (productId: number, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (productId: number) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  if (items.length === 0) {
    return (
      <>
        <AnnouncementBar />
        <Header />
        <main className="min-h-screen bg-hf-bg flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center px-4"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-hf-bg-soft rounded-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-hf-text-muted"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                />
              </svg>
            </div>
            <h1 className="font-heading text-3xl font-bold text-hf-text mb-2">
              JE WINKELWAGEN IS LEEG
            </h1>
            <p className="text-hf-text-muted mb-8">
              Ontdek onze collectie en voeg je favorieten toe.
            </p>
            <Link
              href="/collectie"
              className="inline-flex items-center gap-2 bg-hf-text text-white px-8 py-4 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent transition-colors"
            >
              GA VERDER MET SHOPPEN
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                />
              </svg>
            </Link>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-hf-bg">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-12 py-8 md:py-16">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-4xl md:text-5xl font-bold text-hf-text tracking-tight mb-8 uppercase"
          >
            WINKELWAGEN
            <span className="text-hf-text-muted text-xl ml-3">
              ({totalItems})
            </span>
          </motion.h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex gap-4 md:gap-6 p-4 bg-hf-bg-soft rounded-2xl border border-hf-border"
                  >
                    <div className="relative w-24 h-32 md:w-28 md:h-36 rounded-xl overflow-hidden shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-hf-text-muted font-heading tracking-wider uppercase">
                            {item.brand}
                          </p>
                          <h3 className="font-medium text-hf-text truncate">
                            {item.name}
                          </h3>
                          <p className="text-sm text-hf-text-muted mt-0.5">
                            Maat: {item.size}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="p-2 hover:bg-hf-bg-muted rounded-full transition-colors shrink-0"
                          aria-label="Verwijderen"
                        >
                          <svg
                            className="w-4 h-4 text-hf-text-muted"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6 18 18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>

                      <div className="flex items-end justify-between mt-4">
                        <div className="flex items-center border border-hf-border rounded-full">
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, -1)
                            }
                            className="w-9 h-9 flex items-center justify-center text-hf-text-muted hover:text-hf-text transition-colors"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-hf-text">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, 1)
                            }
                            className="w-9 h-9 flex items-center justify-center text-hf-text-muted hover:text-hf-text transition-colors"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-heading font-bold text-hf-text">
                            &euro;
                            {(item.price * item.quantity)
                              .toFixed(2)
                              .replace(".", ",")}
                          </span>
                          {item.price < item.regularPrice && (
                            <span className="block text-xs text-hf-text-muted line-through">
                              &euro;
                              {(item.regularPrice * item.quantity)
                                .toFixed(2)
                                .replace(".", ",")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-[120px] bg-hf-bg-soft border border-hf-border rounded-2xl p-6 space-y-5">
                {/* Deal Progress */}
                <div className="bg-hf-bg rounded-xl p-4 border border-hf-border">
                  <div className="flex items-center gap-2 mb-3">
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
                    </svg>
                    <span className="font-heading font-bold text-sm text-hf-text tracking-wider">
                      4 HALEN = 3 BETALEN
                    </span>
                  </div>
                  <div className="flex gap-1.5 mb-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className={`flex-1 h-2 rounded-full transition-colors ${
                          n <= totalItems ? "bg-hf-accent" : "bg-hf-border"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-hf-text-muted">
                    {dealActive
                      ? `Je bespaart €${cheapestPrice
                          .toFixed(2)
                          .replace(".", ",")}!`
                      : `Nog ${itemsNeededForDeal} item${
                          itemsNeededForDeal !== 1 ? "s" : ""
                        } voor een gratis product!`}
                  </p>
                </div>

                {/* Subtotal */}
                <div className="flex justify-between text-sm">
                  <span className="text-hf-text-secondary">Subtotaal</span>
                  <span className="font-medium text-hf-text">
                    &euro;{subtotal.toFixed(2).replace(".", ",")}
                  </span>
                </div>

                {dealActive && (
                  <div className="flex justify-between text-sm">
                    <span className="text-hf-accent font-medium">
                      4=3 Korting
                    </span>
                    <span className="text-hf-accent font-bold">
                      -&euro;{cheapestPrice.toFixed(2).replace(".", ",")}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-hf-text-secondary">Verzending</span>
                  <span className="text-hf-success font-medium">
                    {total >= 100 ? "Gratis" : "€4,95"}
                  </span>
                </div>

                {/* Coupon */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Kortingscode"
                    className="flex-1 px-4 py-3 rounded-full border border-hf-border bg-hf-bg text-sm text-hf-text placeholder:text-hf-text-muted focus:outline-none focus:border-hf-text transition-colors"
                  />
                  <button className="px-5 py-3 rounded-full bg-hf-bg border border-hf-border text-xs font-heading font-bold tracking-wider text-hf-text hover:bg-hf-bg-muted transition-colors">
                    TOEPASSEN
                  </button>
                </div>

                <div className="border-t border-hf-border pt-4">
                  <div className="flex justify-between mb-4">
                    <span className="font-heading font-bold text-hf-text tracking-wider">
                      TOTAAL
                    </span>
                    <span className="font-heading text-xl font-bold text-hf-text">
                      &euro;
                      {(total < 100 ? total + 4.95 : total)
                        .toFixed(2)
                        .replace(".", ",")}
                    </span>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-hf-accent text-white py-4 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent-hover transition-colors"
                  >
                    NAAR AFREKENEN
                  </motion.button>
                </div>

                {/* Payment Methods */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  {["iDEAL", "Visa", "Mastercard", "PayPal"].map((method) => (
                    <span
                      key={method}
                      className="text-[10px] text-hf-text-muted bg-hf-bg px-2.5 py-1 rounded border border-hf-border font-medium"
                    >
                      {method}
                    </span>
                  ))}
                </div>

                {/* Trust */}
                <div className="flex items-center justify-center gap-2 text-xs text-hf-text-muted">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
                    />
                  </svg>
                  Veilig betalen &middot; 14 dagen retour
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
