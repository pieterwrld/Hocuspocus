import Image from "next/image";

/** A filled shield with a check, drawn rather than imported so it inherits colour. */
function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5l7.2 3v5.6c0 4.5-3.1 8.4-7.2 9.9-4.1-1.5-7.2-5.4-7.2-9.9V5.5l7.2-3Z"
        fill="currentColor"
        opacity="0.14"
      />
      <path
        d="M12 2.5l7.2 3v5.6c0 4.5-3.1 8.4-7.2 9.9-4.1-1.5-7.2-5.4-7.2-9.9V5.5l7.2-3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="m8.8 12 2.2 2.2 4.2-4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface PaymentBadgeProps {
  /** "panel" is the bordered block; "inline" is a single compact row. */
  variant?: "panel" | "inline";
  invert?: boolean;
  className?: string;
}

/**
 * The shop takes one payment method, so this names it rather than showing a
 * row of card logos the checkout does not actually accept.
 */
export function PaymentBadge({
  variant = "panel",
  invert,
  className = "",
}: PaymentBadgeProps) {
  const logo = (
    <Image
      src="/ideal-wero.png"
      alt="iDEAL en Wero"
      width={1920}
      height={728}
      className={variant === "inline" ? "h-6 w-auto" : "h-8 w-auto md:h-9"}
      priority={false}
    />
  );

  if (variant === "inline") {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <ShieldCheck
          className={`h-4 w-4 shrink-0 ${invert ? "text-camel-soft" : "text-forest"}`}
        />
        <span
          className={`whitespace-nowrap text-[10px] uppercase tracking-[0.2em] ${
            invert ? "text-ink-invert/70" : "text-ink-muted"
          }`}
        >
          Veilig betalen met
        </span>
        {logo}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 border px-4 py-3.5 ${
        invert ? "border-line-dark bg-navy-soft/40" : "border-line-strong bg-ivory"
      } ${className}`}
    >
      <ShieldCheck
        className={`h-6 w-6 shrink-0 ${invert ? "text-camel-soft" : "text-forest"}`}
      />
      <div className="min-w-0 flex-1">
        <p
          className={`text-[10px] uppercase tracking-[0.24em] ${
            invert ? "text-ink-invert/60" : "text-ink-muted"
          }`}
        >
          Veilig betalen met
        </p>
        <p
          className={`mt-0.5 text-[12px] ${
            invert ? "text-ink-invert/80" : "text-ink-soft"
          }`}
        >
          Beveiligde checkout, je bank bevestigt de betaling.
        </p>
      </div>
      {logo}
    </div>
  );
}
