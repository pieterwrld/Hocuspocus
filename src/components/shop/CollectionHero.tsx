import Link from "next/link";
import { CountdownBanner } from "@/components/CountdownBanner";

interface CollectionHeroProps {
  title: string;
  /** Accepted but no longer shown: the client asked for the product count,
   *  the background photo and the description to go, leaving a compact band
   *  that matches the live shop. Kept so existing callers stay unchanged. */
  count?: number;
  image?: string;
  description?: string;
  /** Rendered as the last breadcrumb step when the page sits deeper than /collectie. */
  parent?: { label: string; href: string };
}

export function CollectionHero({ title, parent }: CollectionHeroProps) {
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Collectie", href: "/collectie" },
    ...(parent ? [parent] : []),
  ];

  return (
    <header>
      <div className="bg-navy text-ink-invert">
        <div
          className="mx-auto w-full max-w-[1600px] py-9 text-center md:py-12"
          style={{ paddingInline: "var(--gut)" }}
        >
          <nav aria-label="Kruimelpad" className="mb-4">
            <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[10px] uppercase tracking-[0.26em] text-ink-invert/55">
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-2">
                  <Link href={crumb.href} className="hover:text-ink-invert">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true">/</span>
                </li>
              ))}
              <li className="text-ink-invert">{title}</li>
            </ol>
          </nav>

          <h1 className="h-display text-[clamp(26px,4.4vw,48px)] text-ink-invert">
            {title}
          </h1>
        </div>
      </div>

      {/* The campaign banner sits directly under the black band, as it does
          on the live shop */}
      <CountdownBanner />
    </header>
  );
}
