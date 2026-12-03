"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "./actions";

const LINKS = [
  // Ordered by how often a day here needs them, because on a phone this
  // row scrolls and whatever sits past the edge costs a drag to reach.
  { href: "/beheer", label: "Overzicht" },
  { href: "/beheer/bestellingen", label: "Bestellingen" },
  { href: "/beheer/winkel", label: "Winkel" },
  { href: "/beheer/nieuw-product", label: "Nieuw product" },
  { href: "/beheer/producten", label: "Volgorde" },
  { href: "/beheer/media", label: "Foto's" },
  { href: "/beheer/teksten", label: "Teksten" },
  { href: "/beheer/maattabellen", label: "Maattabellen" },
  { href: "/beheer/voorraadmeldingen", label: "Voorraadmeldingen" },
  { href: "/beheer/controle", label: "Controle" },
];

export function BeheerNav() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement | null>(null);

  /**
   * Brings the current tab into view on a narrow screen.
   *
   * The row scrolls sideways once it no longer fits, so arriving on
   * "Controle" used to leave the row sitting at the start with no sign
   * of where you are. Nothing is set here — the browser is simply told
   * to scroll — so this is the kind of work an effect is for.
   */
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3.5 md:px-8">
        <Link href="/beheer" className="shrink-0">
          <span className="h-display text-[18px]">Hoodfash</span>
          <span className="eyebrow ml-2.5">Beheer</span>
        </Link>

        <nav className="hide-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1">
          {LINKS.map((link) => {
            const active =
              link.href === "/beheer"
                ? pathname === "/beheer"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                ref={active ? activeRef : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex h-9 shrink-0 items-center whitespace-nowrap border px-3.5 text-[11px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                  active
                    ? "border-navy bg-navy text-ink-invert"
                    : "border-line-strong text-ink-soft hover:border-navy hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="text-[11px] uppercase tracking-[0.16em] text-ink-soft hover:text-ink"
          >
            Bekijk site
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="flex h-9 items-center border border-line-strong px-3.5 text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors duration-300 hover:border-clay hover:text-clay"
            >
              Uitloggen
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
