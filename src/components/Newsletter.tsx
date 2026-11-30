'use client';

import { motion } from 'framer-motion';

export default function Newsletter() {
  return (
    <section className="bg-hf-dark py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="max-w-xl mx-auto text-center"
        >
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white uppercase tracking-tight mb-3">
            Word lid & ontvang 10% korting
          </h2>
          <p className="text-white/50 font-body text-sm md:text-base mb-8">
            Schrijf je in voor onze nieuwsbrief en ontvang exclusieve deals, early access en 10% korting op je eerste bestelling.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              placeholder="Je e-mailadres"
              className="flex-1 bg-white/10 border border-white/10 text-white placeholder:text-white/30 px-6 py-4 rounded-full font-body text-sm focus:outline-none focus:border-white/30 transition-colors"
            />
            <button
              type="submit"
              className="bg-white text-hf-dark px-8 py-4 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent hover:text-white transition-all duration-300 shrink-0"
            >
              AANMELDEN
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
