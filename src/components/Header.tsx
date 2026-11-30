"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navigation, siteConfig, type NavItem } from "@/data/site";
import { useCart } from "@/lib/cart";
import {
  CartIcon,
  ChevronDown,
  CloseIcon,
  MenuIcon,
  SearchIcon,
} from "./Icons";
import { SearchDrawer } from "./SearchDrawer";
import { AnnouncementBar } from "./AnnouncementBar";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Header() {
  const pathname = usePathname();
  const { count, cartIconRef, celebration } = useCart();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 240 && y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Navigating away closes whatever was open — derived from the route, so it
  // is adjusted during render rather than in an effect.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setOpenDropdown(null);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-50 bg-bone transition-shadow duration-500 ${
          scrolled ? "shadow-[0_1px_0_rgba(19,41,63,0.12)]" : ""
        }`}
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <AnnouncementBar />

        <div
          className="mx-auto grid h-[var(--hdr)] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4"
          style={{ paddingInline: "var(--gut)" }}
        >
          {/* Left: hamburger on mobile, nav on desktop */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Menu openen"
              className="-ml-2 flex h-11 w-11 items-center justify-center xl:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <nav className="hidden items-center gap-7 xl:flex">
              {navigation.map((item) => (
                <DesktopNavItem
                  key={item.label}
                  item={item}
                  pathname={pathname}
                  open={openDropdown === item.label}
                  onOpen={() => setOpenDropdown(item.children ? item.label : null)}
                />
              ))}
            </nav>
          </div>

          {/* Centre: wordmark */}
          <Link href="/" className="flex items-center justify-center">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              width={180}
              height={40}
              priority
              unoptimized
              className="h-7 w-auto object-contain md:h-8 xl:h-9"
            />
          </Link>

          {/* Right: search + cart */}
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Zoeken"
              className="flex h-11 w-11 items-center justify-center transition-colors hover:text-forest"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            <Link
              href="/cart"
              ref={cartIconRef as React.Ref<HTMLAnchorElement>}
              aria-label={`Winkelwagen, ${count} artikelen`}
              className="relative -mr-2 flex h-11 w-11 items-center justify-center transition-colors hover:text-forest"
            >
              <motion.span
                key={celebration}
                animate={
                  celebration > 0
                    ? { scale: [1, 1.28, 0.94, 1], rotate: [0, -10, 8, 0] }
                    : {}
                }
                transition={{ duration: 0.7, ease: EASE }}
                className="block"
              >
                <CartIcon className="h-5 w-5" />
              </motion.span>

              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="tabular absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-medium leading-none text-ink-invert"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          </div>
        </div>

        {/* Desktop dropdown panel */}
        <AnimatePresence>
          {openDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="absolute inset-x-0 top-full hidden border-t border-line bg-bone xl:block"
            >
              <div
                className="mx-auto max-w-[1600px] py-10"
                style={{ paddingInline: "var(--gut)" }}
              >
                <DropdownPanel
                  item={navigation.find((n) => n.label === openDropdown)!}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDrawer open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function DesktopNavItem({
  item,
  pathname,
  open,
  onOpen,
}: {
  item: NavItem;
  pathname: string;
  open: boolean;
  onOpen: () => void;
}) {
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  return (
    <div onMouseEnter={onOpen} onFocus={onOpen}>
      <Link
        href={item.href}
        data-active={active || open}
        className={`nav-link flex items-center gap-1.5 whitespace-nowrap py-2 text-[11.5px] uppercase tracking-[0.22em] transition-colors ${
          item.highlight ? "text-clay" : "hover:text-forest"
        }`}
      >
        {item.label}
        {item.children && (
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        )}
      </Link>
    </div>
  );
}

function DropdownPanel({ item }: { item: NavItem }) {
  if (!item.children) return null;
  return (
    <div className="grid grid-cols-4 gap-x-10 gap-y-8">
      <div className="col-span-1">
        <p className="eyebrow mb-3">{item.label}</p>
        {item.subtitle && (
          <p className="max-w-[26ch] text-[14px] text-ink-soft">{item.subtitle}</p>
        )}
        <Link
          href={item.href}
          className="nav-link mt-5 inline-block text-[11px] uppercase tracking-[0.26em]"
        >
          Bekijk alles
        </Link>
      </div>

      <div className="col-span-3 grid grid-cols-3 gap-x-10 gap-y-3">
        {item.children.map((child) => (
          <div key={child.label}>
            <Link
              href={child.href}
              className="nav-link inline-block py-1 text-[12px] uppercase tracking-[0.18em] hover:text-forest"
            >
              {child.label}
            </Link>
            {child.children && (
              <div className="mt-1 flex flex-col gap-1 pl-3">
                {child.children.map((sub) => (
                  <Link
                    key={sub.label}
                    href={sub.href}
                    className="text-[13px] text-ink-soft hover:text-forest"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="fixed inset-0 z-[60] grid grid-rows-[auto_1fr_auto] bg-ivory xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Hoofdmenu"
        >
          {/* The logo stays on screen while the menu is open */}
          <div
            className="flex h-[var(--hdr)] items-center justify-between border-b border-line"
            style={{ paddingInline: "var(--gut)" }}
          >
            <Link href="/" onClick={onClose}>
              <Image
                src={siteConfig.logo}
                alt={siteConfig.name}
                width={180}
                height={40}
                unoptimized
                className="h-7 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Menu sluiten"
              className="-mr-2 flex h-11 w-11 items-center justify-center"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div
            className="overflow-y-auto py-2"
            style={{ paddingInline: "var(--gut)" }}
          >
            {navigation.map((item) => {
              const isOpen = expanded === item.label;
              return (
                <div key={item.label} className="border-b border-line">
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`flex-1 py-5 ${item.highlight ? "text-clay" : ""}`}
                    >
                      <span className="block text-[clamp(20px,6vw,28px)] uppercase leading-none tracking-[0.12em]">
                        {item.label}
                      </span>
                      {item.subtitle && (
                        <small className="mt-1.5 block text-[13px] normal-case tracking-normal text-ink-muted">
                          {item.subtitle}
                        </small>
                      )}
                    </Link>

                    {item.children && (
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : item.label)}
                        aria-label={`${item.label} ${isOpen ? "inklappen" : "uitklappen"}`}
                        aria-expanded={isOpen}
                        className="flex h-11 w-11 items-center justify-center"
                      >
                        <ChevronDown
                          className={`h-5 w-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && item.children && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col gap-0.5 pb-5 pl-1">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              onClick={onClose}
                              className="py-2.5 text-[12px] uppercase tracking-[0.2em] text-ink-soft"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div
            className="border-t border-line py-5"
            style={{ paddingInline: "var(--gut)" }}
          >
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-ink-muted">
              <span className="text-trustpilot">★★★★★</span>
              <span>
                {siteConfig.trustpilotScore.toString().replace(".", ",")} ·{" "}
                {siteConfig.trustpilotReviews} reviews
              </span>
            </div>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill-navy mt-4 w-full"
            >
              Stuur ons een appje
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
