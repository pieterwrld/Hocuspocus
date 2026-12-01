import { siteConfig } from "@/data/site";

/**
 * Trustpilot's mark is a row of filled green squares with a white star punched
 * out of each, never outline stars. One SVG, five 24px tiles on a 2px rhythm.
 * Drawn inline so nothing is hotlinked from another shop's CDN.
 */
export function Stars({
  className = "h-4",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const score = siteConfig.trustpilotScore.toFixed(1).replace(".", ",");
  return (
    <svg
      viewBox="0 0 128 24"
      className={`${className} w-auto shrink-0`}
      role="img"
      aria-label={label ?? `${score} van de 5 sterren`}
    >
      {[0, 26, 52, 78, 104].map((x) => (
        <g key={x} transform={`translate(${x})`}>
          <rect width="24" height="24" fill="#00b67a" />
          <path
            d="M12 4.2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6-5-2.8-5 2.8 1.2-5.6L4 10l5.6-.6z"
            fill="#fff"
          />
        </g>
      ))}
    </svg>
  );
}

interface TrustpilotBadgeProps {
  size?: "sm" | "md";
  /** For dark bands: flips the black wordmark to white. */
  invert?: boolean;
  className?: string;
}

/**
 * The compact one-line badge: stars, score with the customer count, wordmark.
 * Reusable on a product page, in a hero or in the footer.
 */
export function TrustpilotBadge({
  size = "sm",
  invert,
  className = "",
}: TrustpilotBadgeProps) {
  const score = siteConfig.trustpilotScore.toFixed(1).replace(".", ",");
  const small = size === "sm";

  return (
    <a
      href={siteConfig.trustpilotUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 ${className}`}
    >
      <Stars className={small ? "h-[15px]" : "h-[18px]"} />

      <span
        className={`${small ? "text-[12.5px]" : "text-[14px]"} ${
          invert ? "text-ink-invert/75" : "text-ink-soft"
        }`}
      >
        <strong
          className={`font-semibold ${invert ? "text-ink-invert" : "text-ink"}`}
        >
          Uitstekend <span className="tabular">{score}</span>
        </strong>{" "}
        · {siteConfig.happyCustomers} tevreden klanten
      </span>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={siteConfig.trustpilotLogo}
        alt="Trustpilot"
        width={80}
        height={20}
        className={`w-auto ${small ? "h-[16px]" : "h-[20px]"} ${
          invert ? "[filter:brightness(0)_invert(1)]" : ""
        }`}
      />

      <span className="sr-only">(opent Trustpilot in een nieuw tabblad)</span>
    </a>
  );
}
