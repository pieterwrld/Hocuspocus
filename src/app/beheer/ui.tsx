import type { ReactNode } from "react";

/** Page heading with an optional lead sentence. */
export function PageHead({
  title,
  intro,
  action,
}: {
  title: string;
  intro?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="h-display text-[clamp(24px,3.4vw,36px)]">{title}</h1>
        {intro && (
          <p className="mt-2 max-w-[70ch] text-[14px] text-ink-soft">{intro}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/** A bordered block grouping related controls. */
export function Card({
  title,
  description,
  children,
  footer,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="border border-line bg-ivory">
      {(title || description) && (
        <div className="border-b border-line px-5 py-4">
          {title && (
            <h2 className="text-[12px] uppercase tracking-[0.2em]">{title}</h2>
          )}
          {description && (
            <p className="mt-1.5 text-[13px] text-ink-soft">{description}</p>
          )}
        </div>
      )}
      <div className="px-5 py-5">{children}</div>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4">
          {footer}
        </div>
      )}
    </section>
  );
}

/** Green when healthy, clay when it needs attention. */
export function Status({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-[13px]">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${ok ? "bg-forest-soft" : "bg-clay"}`}
      />
      {children}
    </span>
  );
}

export const inputClass =
  "w-full border border-line-strong bg-bone px-3 py-2.5 text-[14px] text-ink outline-none transition-colors focus:border-navy";

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warn" | "ok";
  children: ReactNode;
}) {
  const toneClass =
    tone === "warn"
      ? "border-clay/40 bg-clay/5 text-clay"
      : tone === "ok"
        ? "border-forest/30 bg-forest/5 text-forest"
        : "border-line-strong bg-sand/50 text-ink-soft";
  return (
    <p className={`border px-4 py-3 text-[13px] ${toneClass}`}>{children}</p>
  );
}
