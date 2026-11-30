import Link from "next/link";
import {
  iconMap,
  InstagramIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "./Icons";
import { footerColumns, footerUsps, siteConfig } from "@/data/site";

const SOCIALS = [
  { label: "WhatsApp", href: siteConfig.whatsappUrl, Icon: WhatsAppIcon },
  { label: "Instagram", href: siteConfig.instagram, Icon: InstagramIcon },
  { label: "TikTok", href: siteConfig.tiktok, Icon: TikTokIcon },
  { label: "Snapchat", href: siteConfig.snapchat, Icon: SnapchatIcon },
];

export function Footer() {
  return (
    <footer className="bg-navy-deep text-ink-invert">
      <div
        className="mx-auto w-full max-w-[1600px]"
        style={{ paddingInline: "var(--gut)" }}
      >
        <ul className="grid border-b border-line-dark sm:grid-cols-2 lg:grid-cols-4">
          {footerUsps.map((usp, i) => {
            const Icon = iconMap[usp.icon];
            return (
              <li
                key={usp.title}
                className={`flex items-start gap-4 py-7 lg:px-7 ${
                  i > 0 ? "border-line-dark lg:border-l" : "lg:pl-0"
                } ${i < footerUsps.length - 1 ? "border-b border-line-dark sm:border-b-0" : ""}`}
              >
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-camel-soft" />
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-[0.26em]">
                    {usp.title}
                  </span>
                  <span className="text-[13px] leading-snug text-ink-invert/60">
                    {usp.text}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="grid gap-12 py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-10">
          <div className="flex flex-col items-start gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.logoFooter}
              alt={siteConfig.name}
              width={190}
              height={44}
              className="h-11 w-auto"
            />
            <p className="text-[11px] uppercase tracking-[0.26em] text-ink-invert/60">
              {siteConfig.tagline}
            </p>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link tabular text-[14px] text-ink-invert/80"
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

          {footerColumns.map((column) => (
            <nav key={column.title} className="flex flex-col gap-5">
              <h2 className="eyebrow text-ink-invert/50">{column.title}</h2>
              <ul className="flex flex-col gap-3.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="nav-link text-[13.5px] text-ink-invert/75 hover:text-ink-invert"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col items-center gap-6 border-t border-line-dark py-8 sm:flex-row sm:justify-between">
          <p className="text-[11px] uppercase tracking-[0.22em] text-ink-invert/50">
            © 2026 HoodFash. Alle rechten voorbehouden.
          </p>
          <div className="bg-ivory px-4 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.paymentIcons}
              alt="iDEAL, Visa, Mastercard, PayPal, Klarna"
              width={280}
              height={24}
              className="h-6 w-auto"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
