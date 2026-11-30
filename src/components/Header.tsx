'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'NIEUW', href: '/collectie?cat=nieuw' },
  { label: 'HEREN', href: '/collectie?cat=heren' },
  { label: 'DAMES', href: '/collectie?cat=dames' },
  { label: 'WINTERJASSEN', href: '/collectie?cat=winterjassen' },
  { label: 'SCHOENEN', href: '/collectie?cat=schoenen-heren' },
  { label: 'SALE', href: '/collectie?cat=sale' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-hf-border shadow-sm'
          : 'bg-white border-b border-hf-border'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-12">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden relative w-10 h-10 flex flex-col items-center justify-center gap-1.5"
            aria-label="Menu"
          >
            <motion.span
              animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
              className="block w-6 h-0.5 bg-hf-text origin-center"
            />
            <motion.span
              animate={menuOpen ? { opacity: 0, x: -10 } : { opacity: 1, x: 0 }}
              className="block w-6 h-0.5 bg-hf-text"
            />
            <motion.span
              animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
              className="block w-6 h-0.5 bg-hf-text origin-center"
            />
          </button>

          {/* Logo */}
          <Link href="/" className="relative group">
            <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-[0.15em] text-hf-text">
              HOODFASH
            </h1>
            <div className="absolute -bottom-1 left-0 h-[2px] bg-hf-accent w-0 group-hover:w-full transition-all duration-300" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="relative px-4 py-2 text-[13px] font-medium tracking-widest text-hf-text-secondary hover:text-hf-text transition-colors group"
              >
                {item.label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-hf-accent group-hover:w-full transition-all duration-300" />
                {item.label === 'SALE' && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-hf-accent rounded-full animate-pulse" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center gap-2 md:gap-3">
            <button
              className="hidden md:flex items-center justify-center w-10 h-10 rounded-full hover:bg-hf-bg-soft transition-colors"
              aria-label="Zoeken"
            >
              <svg className="w-5 h-5 text-hf-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </button>

            <button
              className="hidden md:flex items-center justify-center w-10 h-10 rounded-full hover:bg-hf-bg-soft transition-colors"
              aria-label="Verlanglijst"
            >
              <svg className="w-5 h-5 text-hf-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </button>

            <Link
              href="/cart"
              className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-hf-bg-soft transition-colors"
              aria-label="Winkelwagen"
            >
              <svg className="w-5 h-5 text-hf-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-hf-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-white lg:hidden"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-hf-border">
              <span className="font-heading text-2xl font-bold tracking-[0.15em] text-hf-text">
                HOODFASH
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-10 h-10 flex items-center justify-center"
                aria-label="Sluiten"
              >
                <svg className="w-6 h-6 text-hf-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex flex-col px-6 pt-8">
              {navItems.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-4 text-2xl font-heading font-bold tracking-wider text-hf-text hover:text-hf-accent transition-colors border-b border-hf-border"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="px-6 mt-8">
              <div className="bg-hf-accent/5 border border-hf-accent/20 rounded-2xl p-4 text-center">
                <p className="font-heading font-bold text-hf-accent tracking-wider text-sm">
                  4 HALEN = 3 BETALEN
                </p>
                <p className="text-xs text-hf-text-muted mt-1">December Deal — Hele collectie</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
