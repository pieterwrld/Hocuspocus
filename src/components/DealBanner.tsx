'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

function DealCountdown() {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const endDate = new Date('2026-12-31T23:59:59+01:00');
    const tick = () => {
      const now = new Date();
      const diff = Math.max(0, endDate.getTime() - now.getTime());
      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex gap-3">
      {[
        { label: 'D', value: time.days },
        { label: 'U', value: time.hours },
        { label: 'M', value: time.minutes },
        { label: 'S', value: time.seconds },
      ].map((b) => (
        <div key={b.label} className="flex items-baseline gap-1">
          <span className="text-2xl md:text-4xl font-heading font-bold text-white tabular-nums">
            {String(b.value).padStart(2, '0')}
          </span>
          <span className="text-xs text-white/40 font-heading">{b.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function DealBanner() {
  return (
    <section className="bg-hf-dark py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="flex-1 text-center md:text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-hf-accent/10 border border-hf-accent/20 rounded-full px-4 py-2 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-hf-accent animate-pulse-glow" />
              <span className="text-xs font-heading font-bold tracking-wider text-hf-accent">DECEMBER DEAL</span>
            </motion.div>

            <h2 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.85] tracking-tight text-white mb-2">
              4 HALEN
            </h2>
            <h2 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.85] tracking-tight text-white mb-4">
              3 BETALEN
            </h2>
            <p className="font-heading text-lg md:text-2xl font-semibold text-hf-accent tracking-wide mb-6">
              HET GOEDKOOPSTE ITEM IS <span className="underline decoration-2 underline-offset-4">GRATIS</span>
            </p>

            <p className="text-white/50 font-body text-sm md:text-base max-w-md mx-auto md:mx-0 mb-8 leading-relaxed">
              Koop 4 artikelen en betaal er maar 3. Het goedkoopste artikel is gratis. Geldig op de hele collectie — de hele maand december.
            </p>

            <div className="mb-8">
              <p className="text-xs text-white/30 tracking-wider font-heading mb-3">ACTIE EINDIGT OVER</p>
              <DealCountdown />
            </div>

            <Link
              href="/collectie"
              className="inline-flex items-center gap-3 bg-hf-accent text-white px-8 py-4 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent-hover transition-colors duration-300"
            >
              PROFITEER NU
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex-1 flex justify-center"
          >
            <div className="relative w-72 md:w-80">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className={`${i > 0 ? '-mt-16 md:-mt-20' : ''} relative`}
                  style={{ zIndex: 4 - i }}
                >
                  <div
                    className={`bg-hf-dark-elevated border border-white/10 rounded-2xl p-4 flex items-center gap-4 ${
                      i === 3 ? 'ring-2 ring-hf-accent' : ''
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                      <span className="font-heading text-lg font-bold text-white/40">
                        {i + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="h-2 bg-white/10 rounded-full w-3/4 mb-2" />
                      <div className="h-2 bg-white/5 rounded-full w-1/2" />
                    </div>
                    {i === 3 && (
                      <span className="bg-hf-accent text-white text-[10px] font-heading font-bold tracking-wider px-3 py-1.5 rounded-full shrink-0">
                        GRATIS!
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
