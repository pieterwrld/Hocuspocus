'use client';

import { motion } from 'framer-motion';

const reviews = [
  { text: 'Super snelle levering en uitstekende kwaliteit!', author: 'Yassine M.', rating: 5 },
  { text: 'Beste webshop voor premium streetwear. Aanrader!', author: 'Lisa K.', rating: 5 },
  { text: 'Al 3x besteld, altijd top service.', author: 'Mo A.', rating: 5 },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-4 h-4 ${i < count ? 'text-emerald-500' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function SocialProof() {
  return (
    <section className="bg-hf-bg py-12 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Stars count={5} />
          </div>
          <p className="font-heading text-3xl md:text-4xl font-bold text-hf-text">
            4.8 <span className="text-hf-text-muted text-xl font-normal">/ 5</span>
          </p>
          <p className="text-sm text-hf-text-muted mt-1 font-body">
            Gebaseerd op 258+ beoordelingen op Trustpilot
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {reviews.map((review, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="bg-hf-bg-soft border border-hf-border rounded-2xl p-6"
            >
              <Stars count={review.rating} />
              <p className="text-hf-text font-body mt-4 leading-relaxed">
                &ldquo;{review.text}&rdquo;
              </p>
              <p className="text-sm text-hf-text-muted font-medium mt-4">
                — {review.author}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
