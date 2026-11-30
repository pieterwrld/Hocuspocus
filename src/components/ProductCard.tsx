'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/data/products';

function getDiscount(regular: number, sale: number | null): number | null {
  if (!sale || sale >= regular) return null;
  return Math.round(((regular - sale) / regular) * 100);
}

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const discount = getDiscount(product.regularPrice, product.salePrice);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      whileHover={{ y: -4 }}
    >
      <Link href={`/product/${product.slug}`} className="group block">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-hf-bg-soft border border-hf-border mb-3">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount && (
              <span className="bg-hf-accent text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                -{discount}%
              </span>
            )}
            {product.badge === 'NIEUW' && (
              <span className="bg-hf-dark text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                NIEUW
              </span>
            )}
            <span className="bg-hf-gold text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse-glow">
              4=3
            </span>
          </div>

          {/* Quick Add on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <button className="w-full bg-hf-dark text-white text-xs font-heading font-bold tracking-wider py-3 rounded-full hover:bg-hf-accent transition-colors">
              VOEG TOE
            </button>
          </div>

          {/* Wishlist */}
          <button
            className="absolute top-3 right-3 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white shadow-sm"
            aria-label="Toevoegen aan verlanglijst"
          >
            <svg className="w-4 h-4 text-hf-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
          </button>
        </div>

        {/* Info */}
        <div className="px-1">
          <p className="text-[11px] text-hf-text-muted font-medium tracking-wider uppercase mb-0.5">
            {product.brand}
          </p>
          <h3 className="text-sm text-hf-text font-medium leading-tight line-clamp-2 mb-1.5 group-hover:text-hf-accent transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            {product.salePrice ? (
              <>
                <span className="text-sm font-heading font-bold text-hf-accent">
                  €{product.salePrice.toFixed(2).replace('.', ',')}
                </span>
                <span className="text-xs text-hf-text-muted line-through">
                  €{product.regularPrice.toFixed(2).replace('.', ',')}
                </span>
              </>
            ) : (
              <span className="text-sm font-heading font-bold text-hf-text">
                €{product.regularPrice.toFixed(2).replace('.', ',')}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
