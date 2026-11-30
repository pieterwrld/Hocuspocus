import Image from "next/image";
import Link from "next/link";

const FALLBACK_IMAGE =
  "https://hoodfash.com/wp-content/uploads/2026/10/WhatsApp-Image-2026-10-06-at-11.51.01-768x1025.jpeg";

interface CollectionHeroProps {
  title: string;
  count: number;
  image?: string;
  description?: string;
  /** Rendered as the last breadcrumb step when the page sits deeper than /collectie. */
  parent?: { label: string; href: string };
}

export function CollectionHero({
  title,
  count,
  image,
  description,
  parent,
}: CollectionHeroProps) {
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Collectie", href: "/collectie" },
    ...(parent ? [parent] : []),
  ];

  return (
    <header className="hero-scrim relative isolate flex min-h-[clamp(300px,42vh,460px)] items-end overflow-hidden bg-navy">
      <Image
        src={image || FALLBACK_IMAGE}
        alt=""
        fill
        sizes="100vw"
        priority
        className="object-cover object-[50%_35%]"
        unoptimized
      />

      <div
        className="relative z-10 mx-auto w-full max-w-[1600px] pb-12 pt-12 md:pt-16 md:pb-16"
        style={{ paddingInline: "var(--gut)" }}
      >
        <nav aria-label="Kruimelpad" className="mb-6">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] uppercase tracking-[0.26em] text-ink-invert/60">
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

        <h1 className="h-display max-w-[16ch] text-[clamp(32px,5vw,64px)] text-ink-invert">
          {title}
        </h1>

        {description && (
          <p className="mt-5 max-w-[56ch] text-[15px] text-ink-invert/75">
            {description}
          </p>
        )}

        <p className="mt-6 text-[11px] uppercase tracking-[0.26em] text-ink-invert/60">
          <span className="tabular text-ink-invert">{count}</span>{" "}
          {count === 1 ? "product" : "producten"}
        </p>
      </div>
    </header>
  );
}
