"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "./actions";

const LINKS = [
  { href: "/beheer", label: "Overzicht" },
  { href: "/beheer/nieuw-product", label: "Nieuw product" },
  { href: "/beheer/producten", label: "Producten" },
  { href: "/beheer/winkel", label: "Winkel" },
  { href: "/beheer/teksten", label: "Teksten" },
  { href: "/beheer/media", label: "Foto's" },
  { href: "/beheer/maattabellen", label: "Maattabellen" },
  { href: "/beheer/voorraadmeldingen", label: "Voorraadmeldingen" },
  { href: "/beheer/controle", label: "Controle" },
];

export function BeheerNav() {
  const pathname = usePathname();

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
