'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { categories } from '@/data/products';

const displayCategories = [
  'WINTERJASSEN',
  'SCHOENEN',
  'TRUIEN & HOODIES',
  'DAMES TASSEN',
  'TRAININGSPAKKEN',
  'JEANS',
];

export default function CategoryGrid() {
  const cats = displayCategories
    .map((name) => categories.find((c) => c.name === name))
    .filter(Boolean) as typeof categories;

  return (
    <section className="bg-hf-bg py-12 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="mb-10 md:mb-14"
        >
          <h2 className="font-heading text-3xl md:text-5xl font-bold uppercase tracking-tight text-hf-text">
            Shop per categorie
          </h2>
          <p className="font-display italic text-hf-text-muted mt-2 text-base md:text-lg">
            Ontdek onze collectie
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {cats.map((cat, i) => {
            const isLarge = i < 2;
            return (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className={isLarge ? 'col-span-1 md:col-span-1 md:row-span-2' : ''}
              >
                <Link href={`/collectie?cat=${cat.slug}`} className="group block relative overflow-hidden rounded-2xl">
                  <div className={`relative ${isLarge ? 'aspect-[3/4]' : 'aspect-[4/5] md:aspect-[3/4]'}`}>
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes={isLarge ? '(max-width: 768px) 50vw, 33vw' : '(max-width: 768px) 50vw, 33vw'}
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                      <motion.div className="transform transition-transform duration-300 group-hover:-translate-y-1">
                        <h3
                          className={`font-heading font-bold uppercase tracking-wide text-white ${
                            isLarge ? 'text-xl md:text-3xl' : 'text-lg md:text-xl'
                          }`}
                        >
                          {cat.name}
                        </h3>
                        <p className="text-white/60 text-xs md:text-sm mt-1 font-body">
                          {cat.count} producten
                        </p>
                      </motion.div>
                    </div>

                    <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border border-white/20">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
