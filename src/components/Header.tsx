"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { imageForHref, navigation, siteConfig, type NavItem } from "@/data/site";
import { TrustpilotBadge } from "./TrustpilotBadge";
import { useCart } from "@/lib/cart";
import { useCartDrawer } from "./cart/CartDrawer";
import {
  CartIcon,
  ChatIcon,
  ChevronDown,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  ShieldIcon,
} from "./Icons";
import { SearchDrawer } from "./SearchDrawer";
import { AnnouncementBar } from "./AnnouncementBar";
import { CountdownBar } from "./CountdownBar";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Closes the mobile menu on the two things people actually worry about. */
const MENU_USPS = [
  {
    Icon: ShieldIcon,
    title: "Topkwaliteit",
    text: "Elk item met de hand gecontroleerd",
  },
  {
    Icon: ChatIcon,
    title: "Klantenservice",
    text: "24/7 bereikbaar via WhatsApp",
  },
];

export function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const { count, cartIconRef, celebration } = useCart();
  const { openDrawer } = useCartDrawer();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    // The header stays put on scroll — only its shadow changes.
    const onScroll = () => setScrolled(window.scrollY > 8);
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

  // The header holds a marquee, the logo row and the countdown strip, and
  // each can change height. Measuring the whole thing keeps the page offset
  // and every `sticky` element below it honest.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const sync = () =>
      root.style.setProperty("--hdr-stack", `${Math.round(el.offsetHeight)}px`);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--hdr-stack");
    };
  }, []);

  return (
    <>
      <header
        ref={headerRef}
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
              className="h-9 w-auto object-contain md:h-10 xl:h-12"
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

            <button
              type="button"
              onClick={openDrawer}
              ref={cartIconRef as React.Ref<HTMLButtonElement>}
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
            </button>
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

        {/* Under the header, not above it, and sticky along with it */}
        <CountdownBar />
      </header>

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
        className={`nav-link font-condensed flex items-center gap-1.5 whitespace-nowrap py-2 text-[14px] font-bold uppercase tracking-[0.14em] transition-colors ${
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
        <Link
          href={item.href}
          className="nav-link font-condensed mt-5 inline-block text-[12px] font-bold uppercase tracking-[0.2em]"
        >
          Bekijk alles
        </Link>
      </div>

      {/* Compact rows: a small photo beside the name, never a big square */}
      <div className="col-span-3 grid grid-cols-3 gap-x-5 gap-y-1">
        {item.children.map((child) => {
          const thumb = imageForHref(child.href);
          return (
            <div key={child.label}>
              <Link
                href={child.href}
                className="group/tile flex items-center gap-3 py-1.5"
              >
                <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[12px] border border-line bg-sand transition-colors duration-500 group-hover/tile:border-line-strong">
                  {thumb && (
                    <Image
                      src={thumb}
                      alt=""
                      fill
                      sizes="44px"
                      unoptimized
                      className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover/tile:scale-[1.06]"
                    />
                  )}
                </span>
                <span className="font-condensed min-w-0 text-[13px] font-bold uppercase leading-tight tracking-[0.1em] transition-colors group-hover/tile:text-forest">
                  {child.label}
                </span>
              </Link>

              {child.children && (
                <div className="mb-1 flex flex-wrap gap-x-3 gap-y-1 pl-14">
                  {child.children.map((sub) => (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      className="font-condensed text-[12.5px] font-semibold uppercase tracking-[0.08em] text-ink-soft hover:text-forest"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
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
          className="fixed inset-0 z-[60] grid grid-rows-[auto_auto_1fr_auto] bg-ivory xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Hoofdmenu"
        >
          {/* The rating sits above everything, the first thing you see */}
          <div
            className="flex items-center justify-center border-b border-line bg-bone py-2.5"
            style={{ paddingInline: "var(--gut)" }}
          >
            <TrustpilotBadge size="xs" full />
          </div>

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
                className="h-10 w-auto object-contain"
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
                      className={`flex-1 py-3.5 ${item.highlight ? "text-clay" : ""}`}
                    >
                      <span
                        className={`font-condensed block uppercase leading-none ${
                          item.highlight
                            ? "text-[clamp(21px,6vw,28px)] font-bold tracking-[0.08em]"
                            : "text-[clamp(19px,5.4vw,25px)] font-bold tracking-[0.12em]"
                        }`}
                      >
                        {item.label}
                      </span>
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
                        {/* Two per row on a phone.
                            The divider is drawn as a border on the right
                            cell with real padding either side of it. It
                            used to be a `gap-px` grid bleeding the
                            background through, which left the line
                            touching the right column's photos with
                            nothing to breathe. */}
                        <div className="mb-5 grid grid-cols-2">
                          {item.children.map((child, i) => {
                            const thumb = imageForHref(child.href);
                            return (
                              <Link
                                key={child.label}
                                href={child.href}
                                onClick={onClose}
                                className={`group/row flex min-h-[60px] items-center gap-3 border-b border-line py-2.5 ${
                                  i % 2 === 0
                                    ? "pr-5"
                                    : "border-l border-line pl-5"
                                }`}
                              >
                                <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-line bg-sand">
                                  {thumb && (
                                    <Image
                                      src={thumb}
                                      alt=""
                                      fill
                                      sizes="44px"
                                      unoptimized
                                      className="object-cover"
                                    />
                                  )}
                                </span>
                                <span className="font-condensed min-w-0 hyphens-auto break-words text-[13.5px] font-bold uppercase leading-[1.15] tracking-[0.04em] text-ink">
                                  {child.label}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div
            className="grid grid-cols-2 border-t border-line"
            style={{ paddingInline: "var(--gut)" }}
          >
            {MENU_USPS.map((usp, i) => (
              <div
                key={usp.title}
                className={`flex items-start gap-2.5 py-4 pr-3 ${
                  i > 0 ? "border-l border-line pl-4" : ""
                }`}
              >
                <usp.Icon className="mt-[2px] h-4 w-4 shrink-0 text-camel" />
                <span className="min-w-0">
                  <span className="font-condensed block text-[12px] font-bold uppercase tracking-[0.12em]">
                    {usp.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-ink-muted">
                    {usp.text}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
