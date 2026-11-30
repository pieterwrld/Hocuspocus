'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/data/products';

interface ProductSectionProps {
  title: string;
  subtitle: string;
  products: Product[];
  viewAllHref: string;
  accent?: boolean;
}

export default function ProductSection({ title, subtitle, products, viewAllHref, accent }: ProductSectionProps) {
  return (
    <section className={`py-12 md:py-24 ${accent ? 'bg-hf-bg-soft' : 'bg-hf-bg'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between mb-10 md:mb-14"
        >
          <div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold uppercase tracking-tight text-hf-text">
              {title}
            </h2>
            <p className="font-display italic text-hf-text-muted mt-1 text-base md:text-lg">
              {subtitle}
            </p>
          </div>
          <Link
            href={viewAllHref}
            className="hidden md:inline-flex items-center gap-2 text-sm font-heading font-semibold tracking-wider text-hf-text hover:text-hf-accent transition-colors group"
          >
            ALLES BEKIJKEN
            <svg
              className="w-4 h-4 group-hover:translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-2 text-sm font-heading font-semibold tracking-wider text-hf-text hover:text-hf-accent transition-colors"
          >
            ALLES BEKIJKEN
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
