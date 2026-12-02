import { ImageResponse } from "next/og";

/**
 * The card people see when this shop is pasted into WhatsApp.
 *
 * There was no og:image at all, so a shared link arrived as a bare line
 * of text — the least convincing thing a shop can look like in a chat,
 * which is where most of this shop's traffic is handed around.
 *
 * Drawn here rather than uploaded so it cannot drift from the site: the
 * same black, the same cyan, the same H as the favicon, and a line that
 * says what the offer is. Generated once and cached, so sharing a link
 * never waits on it.
 */

export const alt = "HOODFASH, premium streetwear. 4 halen = 3 betalen.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** WhatsApp re-fetches rarely; a day is plenty and keeps it cheap. */
export const revalidate = 86400;

const INK = "#ffffff";
const BACKGROUND = "#000000";
const ACCENT = "#00cfff";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BACKGROUND,
          padding: "68px 76px",
          fontFamily: "sans-serif",
        }}
      >
        {/* A glow in the brand's cyan, so the card is not a black slab */}
        <div
          style={{
            position: "absolute",
            top: -260,
            right: -180,
            width: 760,
            height: 760,
            borderRadius: 999,
            background: ACCENT,
            opacity: 0.16,
            filter: "blur(130px)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* The same H as the favicon, drawn the same way */}
          <svg width="72" height="72" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill={INK} />
            <g fill={BACKGROUND}>
              <rect x="18" y="14" width="9" height="36" />
              <rect x="37" y="14" width="9" height="36" />
              <rect x="18" y="28" width="28" height="8" />
            </g>
          </svg>
          <span
            style={{
              color: INK,
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: 6,
            }}
          >
            HOODFASH
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span
            style={{
              color: ACCENT,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: 8,
            }}
          >
            CYBER DECEMBER · TOT 80% KORTING
          </span>
          <span
            style={{
              color: INK,
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -1,
            }}
          >
            4 halen,
          </span>
          <span
            style={{
              color: ACCENT,
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -1,
              marginTop: -28,
            }}
          >
            3 betalen.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: 26,
          }}
        >
          {[
            "Het goedkoopste gratis",
            "Binnen 2 werkdagen in huis",
            "Betaal met iDEAL",
          ].map((line) => (
            <span
              key={line}
              style={{ color: "rgba(255,255,255,0.72)", fontSize: 24 }}
            >
              {line}
            </span>
          ))}
        </div>
      </div>
    ),
    size
  );
}
