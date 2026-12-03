import Link from "next/link";

/** The compact banner every content page opens with. */
export function PageIntro({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="bg-navy text-ink-invert">
      <div
        className="mx-auto w-full max-w-[1600px] py-14 md:py-20"
        style={{ paddingInline: "var(--gut)" }}
      >
        <nav className="mb-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-ink-invert/55">
          <Link href="/" className="hover:text-ink-invert">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink-invert">{title}</span>
        </nav>
        <p className="eyebrow mb-4 text-camel-soft">{eyebrow}</p>
        <h1 className="h-display max-w-[20ch] text-[clamp(32px,5vw,64px)]">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-ink-invert/75">
            {intro}
          </p>
        )}
      </div>
    </section>
  );
}
