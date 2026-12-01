import { siteConfig } from "@/data/site";

/** The one star outline the mark is built from, reused at every size. */
const STAR_PATH =
  "M12 4.2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6-5-2.8-5 2.8 1.2-5.6L4 10l5.6-.6z";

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
          <path d={STAR_PATH} fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The Trustpilot lockup: green star, then the wordmark.
 *
 * This used to be an SVG fetched from the shop's own domain, which quietly
 * failed to load and left the badge ending in nothing. Drawing it here means
 * it renders with no network at all. The star scales in `em` so it always
 * matches whatever type size the caller sets.
 */
export function TrustpilotWordmark({
  className = "",
  invert,
}: {
  className?: string;
  invert?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-[0.3em] ${className}`}
      aria-label="Trustpilot"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[1.15em] w-auto shrink-0"
        aria-hidden="true"
      >
        <path d={STAR_PATH} fill="#00b67a" />
      </svg>
      <span
        className={`font-semibold tracking-[-0.02em] ${
          invert ? "text-ink-invert" : "text-ink"
        }`}
      >
        Trustpilot
      </span>
    </span>
  );
}

interface TrustpilotBadgeProps {
  size?: "sm" | "md";
  /** For dark bands: flips the wordmark to white. */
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

      <TrustpilotWordmark
        invert={invert}
        className={small ? "text-[13px]" : "text-[15px]"}
      />

      <span className="sr-only">(opent Trustpilot in een nieuw tabblad)</span>
    </a>
  );
}
