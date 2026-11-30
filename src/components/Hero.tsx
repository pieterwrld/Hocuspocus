'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const slides = [
  {
    image: 'https://hoodfash.com/wp-content/uploads/2026/04/ChatGPT-Image-15-apr-2026-00_03_52.webp',
    pretitle: 'DECEMBER DEAL',
    title: '4 HALEN\n3 BETALEN',
    subtitle: 'Koop 4 items en betaal er maar 3. Het goedkoopste item is gratis!',
    cta: 'SHOP DE DEAL',
    href: '/collectie',
    overlay: 'from-black/70 via-black/40 to-transparent',
  },
  {
    image: 'https://hoodfash.com/wp-content/uploads/2026/09/2aecf0cb-a710-4398-b958-1886c109dee6-600x800.jpeg',
    pretitle: 'HOODFASH — NR.1 IN KWALITEIT',
    title: 'DE NIEUWSTE\nCOLLECTIES',
    subtitle: 'Premium streetwear van Dior, Gucci, Moncler en meer.',
    cta: 'ONTDEK NIEUW',
    href: '/collectie?cat=nieuw',
    overlay: 'from-black/60 via-black/30 to-transparent',
  },
  {
    image: 'https://hoodfash.com/wp-content/uploads/2026/07/WhatsApp-Image-2026-07-07-at-13.20.15-768x1024.jpeg',
    pretitle: 'WINTERCOLLECTIE 2026',
    title: 'STAY WARM\nSTAY FLY',
    subtitle: 'Canada Goose, Moncler, Loro Piana — alle topmerken.',
    cta: 'BEKIJK JASSEN',
    href: '/collectie?cat=winterjassen',
    overlay: 'from-black/60 via-black/30 to-transparent',
  },
];

function CountdownTimer() {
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

  const blocks = [
    { label: 'DAGEN', value: time.days },
    { label: 'UREN', value: time.hours },
    { label: 'MIN', value: time.minutes },
    { label: 'SEC', value: time.seconds },
  ];

  return (
    <div className="flex gap-3">
      {blocks.map((b) => (
        <div key={b.label} className="flex flex-col items-center">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
            <span className="text-xl md:text-2xl font-heading font-bold text-white tabular-nums">
              {String(b.value).padStart(2, '0')}
            </span>
          </div>
          <span className="text-[9px] md:text-[10px] text-white/50 font-medium mt-1.5 tracking-wider">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (index: number) => {
      setDirection(index > current ? 1 : -1);
      setCurrent(index);
    },
    [current],
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? '-30%' : '30%', opacity: 0 }),
  };

  return (
    <section className="relative h-[60vh] md:h-[85vh] overflow-hidden bg-hf-dark">
      <AnimatePresence custom={direction} mode="popLayout">
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`} />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col justify-end pb-12 md:pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-4"
            >
              <div className="w-8 h-[2px] bg-hf-accent" />
              <span className="text-xs md:text-sm font-heading font-semibold tracking-[0.3em] text-hf-accent">
                {slide.pretitle}
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="font-heading text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold leading-[0.9] tracking-tight text-white mb-4 whitespace-pre-line"
            >
              {slide.title}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-base md:text-lg text-white/70 max-w-md mb-8 font-body"
            >
              {slide.subtitle}
            </motion.p>

            {current === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-8"
              >
                <p className="text-xs text-white/40 tracking-wider font-heading mb-3">ACTIE EINDIGT OVER</p>
                <CountdownTimer />
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Link
                href={slide.href}
                className="group inline-flex items-center gap-3 bg-white text-hf-dark px-8 py-4 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent hover:text-white transition-all duration-300"
              >
                {slide.cta}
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
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-6 right-6 md:bottom-10 md:right-12 flex items-center gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className="relative w-10 h-1 rounded-full overflow-hidden bg-white/20"
              aria-label={`Slide ${i + 1}`}
            >
              {i === current && (
                <motion.div
                  className="absolute inset-0 bg-white rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 6, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                />
              )}
            </button>
          ))}
        </div>

        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 hidden md:flex"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-[10px] text-white/30 tracking-widest font-heading">SCROLL</span>
          <div className="w-[1px] h-6 bg-gradient-to-b from-white/40 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
