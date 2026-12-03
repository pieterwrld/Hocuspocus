"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  iconMap,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "./Icons";
import { PaymentBadge } from "./PaymentBadge";
import { footerColumns, footerUsps, siteConfig } from "@/data/site";

const SOCIALS = [
  { label: "WhatsApp", href: siteConfig.whatsappUrl, Icon: WhatsAppIcon },
  { label: "TikTok", href: siteConfig.tiktok, Icon: TikTokIcon },
  { label: "Snapchat", href: siteConfig.snapchat, Icon: SnapchatIcon },
];

const STATS = [
  { value: "1150+", label: "Leden" },
  { value: "10%", label: "Korting" },
  { value: "24/7", label: "Updates" },
];

/** Two USPs per page, so the four items make two pages on a phone. */
const USP_PAGE_SIZE = 2;

const uspPages = Array.from(
  { length: Math.ceil(footerUsps.length / USP_PAGE_SIZE) },
  (_, i) => footerUsps.slice(i * USP_PAGE_SIZE, i * USP_PAGE_SIZE + USP_PAGE_SIZE)
);

const AUTOPLAY_MS = 4000;

const RAISES_BAND = (path: string) =>
  path === "/" || path.startsWith("/product/");

export function Footer() {
  const raisedHere = RAISES_BAND(usePathname());
  return (
    <footer>
      {/* The home and product pages place this above their own closing
          sections, where it is read rather than scrolled past; everywhere
          else it keeps its place at the foot. */}
      {!raisedHere && <MemberBand />}

      <div className="bg-navy-deep text-ink-invert">
        <div
          className="mx-auto w-full max-w-[1600px]"
          style={{ paddingInline: "var(--gut)" }}
        >
          <UspCarousel />

          {/* Collapsed rows sit flush so their hairlines read as one list on a
                phone; the columns get their gap back from lg. */}
          <div className="grid gap-y-0 py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-10">
            <div className="mb-10 flex flex-col items-start gap-6 lg:mb-0">
              {/* The wordmark is dark artwork, so it is flattened to pure
                  white to read against the navy footer. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.logo}
                alt={siteConfig.name}
                width={190}
                height={44}
                className="h-11 w-auto [filter:brightness(0)_invert(1)]"
              />
              <p className="font-condensed text-[13px] font-semibold uppercase tracking-[0.2em] text-ink-invert/75">
                {siteConfig.tagline}
              </p>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-link tabular inline-flex min-h-9 items-center text-[14px] text-ink-invert/80"
              >
                {siteConfig.whatsappNumber}
              </a>

              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill pill-light"
              >
                Stuur ons een appje
              </a>

              <ul className="flex gap-px bg-line-dark">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-11 w-11 items-center justify-center bg-navy-deep text-ink-invert/70 transition-colors duration-500 hover:bg-forest hover:text-ink-invert"
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {footerColumns.map((column, i) => (
              <FooterColumn key={column.title} column={column} index={i} />
            ))}
          </div>

          <div className="flex flex-col items-center gap-6 border-t border-line-dark py-8 sm:flex-row sm:justify-between">
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-invert/50">
              © 2026 HoodFash. Alle rechten voorbehouden.
            </p>
            <PaymentBadge variant="inline" invert />
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * Collapsed on a phone, open on desktop, as on the live shop.
 *
 * A native `details` would be the obvious choice, but Chrome now hides a
 * closed panel through `::details-content`, so author CSS on the child can no
 * longer force it visible at a breakpoint. An explicit toggle keeps the
 * desktop column reliably open while staying accessible.
 */
function FooterColumn({
  column,
  index,
}: {
  column: (typeof footerColumns)[number];
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `footer-col-${index}`;

  return (
    <nav className="border-b border-line-dark lg:border-0">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center justify-between py-4 text-left lg:pointer-events-none lg:cursor-default lg:py-0 lg:pb-5"
        >
          <span className="font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-ink-invert">
            {column.title}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-ink-invert/50 transition-transform duration-300 lg:hidden ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </h2>

      <ul
        id={panelId}
        className={`flex-col gap-1 pb-3 lg:flex lg:pb-0 ${open ? "flex" : "hidden"}`}
      >
        {column.links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="nav-link inline-flex min-h-9 items-center text-[14px] font-medium text-ink-invert/80 hover:text-ink-invert"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Sits on every page, so the WhatsApp channel is always one tap away.
 *  Laid out the way the live shop does it: centred, one column. */
/**
 * Rendered by the pages that want it high up — the home page and a
 * product page — and by the footer everywhere else. One piece of markup
 * either way, so the two never drift apart.
 */
export function MemberBand() {
  return (
    <section className="relative overflow-hidden bg-navy text-ink-invert">
      {/* A single neon wash, so the band lifts off the black footer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--color-camel) 0%, transparent 70%)",
        }}
      />

      <div
        className="relative mx-auto flex w-full max-w-[760px] flex-col items-center gap-5 py-14 text-center md:py-20"
        style={{ paddingInline: "var(--gut)" }}
      >
        <p className="font-condensed inline-flex items-center gap-2.5 rounded-full border border-camel/40 bg-camel/10 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.26em] text-camel">
          <span aria-hidden="true">✦</span>
          Exclusief voor leden
        </p>

        <h2 className="h-display text-[clamp(30px,7vw,54px)] leading-[1.02]">
          Blijf als eerste
          <br />
          <span className="text-camel">op de hoogte!</span>
        </h2>

        <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-invert/70">
          Ontvang exclusieve kortingen en updates over nieuwe collecties direct
          in je WhatsApp.
        </p>

        <p className="flex items-center justify-center gap-2.5 text-[15px] font-semibold text-camel">
          <span aria-hidden="true">🎁</span>
          Meld je aan en pak 10% korting op je volgende aankoop!
        </p>

        <a
          href={siteConfig.whatsappChannel}
          target="_blank"
          rel="noopener noreferrer"
          className="font-condensed mt-2 inline-flex h-[62px] w-full max-w-[420px] items-center justify-center gap-3 rounded-full bg-whatsapp-soft px-8 text-[15px] font-bold uppercase tracking-[0.12em] text-ink-invert transition-colors duration-500 hover:bg-whatsapp"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Join de WhatsApp groep
        </a>

        <p className="text-[13px] text-ink-invert/45">
          Mis geen enkele aanbieding — word deel van onze community
        </p>

        <dl className="mt-6 grid w-full max-w-[520px] grid-cols-3 border-t border-line-dark pt-8">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1.5 px-2 text-center"
            >
              <dt className="sr-only">{stat.label}</dt>
              <dd className="flex flex-col items-center gap-1.5">
                <span className="h-display text-[clamp(26px,5.6vw,40px)] text-ink-invert">
                  {stat.value}
                </span>
                <span className="font-condensed text-[10px] uppercase tracking-[0.24em] text-ink-invert/55">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function UspCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.clientWidth === 0) return;
      setPage(Math.round(el.scrollLeft / el.clientWidth));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (reduced || paused) return;
    const id = window.setInterval(() => {
      const el = trackRef.current;
      // From lg up the pages sit side by side and there is nothing to advance.
      if (!el || el.scrollWidth <= el.clientWidth + 4) return;
      const current = Math.round(el.scrollLeft / el.clientWidth);
      const next = (current + 1) % uspPages.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused]);

  const goTo = useCallback((index: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  return (
    <div
      className="border-b border-line-dark"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Onze service"
        className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain lg:overflow-x-visible"
      >
        {uspPages.map((group, pageIndex) => (
          <div
            key={pageIndex}
            role="group"
            aria-label={`Pagina ${pageIndex + 1} van ${uspPages.length}`}
            className="w-full shrink-0 snap-start lg:w-auto lg:flex-1 lg:shrink"
          >
            <ul className="grid h-full grid-cols-2">
              {group.map((usp, i) => {
                const Icon = iconMap[usp.icon];
                return (
                  <li
                    key={usp.title}
                    className={`flex items-start gap-3 py-7 pr-4 sm:gap-4 lg:pr-7 ${
                      i > 0
                        ? "border-l border-line-dark pl-4 lg:pl-7"
                        : // Page two only needs a divider once the pages sit
                          // side by side; on mobile it would hug the gutter.
                          pageIndex > 0
                          ? "lg:border-l lg:border-line-dark lg:pl-7"
                          : "lg:pl-0"
                    }`}
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-camel-soft sm:h-6 sm:w-6" />
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="font-condensed text-[13px] font-bold uppercase leading-snug tracking-[0.14em] text-ink-invert sm:text-[15px] sm:tracking-[0.16em]">
                        {usp.title}
                      </span>
                      <span className="text-[12px] leading-snug text-ink-invert/65 sm:text-[13px]">
                        {usp.text}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Dashes, never dots, and only where there is something to page through */}
      <div className="flex items-center justify-center gap-2 pb-4 lg:hidden">
        {uspPages.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Ga naar pagina ${i + 1}`}
            aria-current={i === page}
            className="flex h-9 items-center px-1"
          >
            <span
              className={`block h-[3px] transition-[width,background-color] duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] ${
                i === page ? "w-10 bg-camel-soft" : "w-5 bg-line-dark"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
