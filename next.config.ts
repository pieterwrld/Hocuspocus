import type { NextConfig } from "next";

/**
 * Where WordPress lives once the apex belongs to this app. Until the
 * switch it is still the apex itself, and these rules simply never fire.
 */
const WP_HOST = (
  process.env.NEXT_PUBLIC_WP_HOST ?? "https://wp.hoodfash.com"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hoodfash.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "www.hoodfash.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "wp.hoodfash.com",
        pathname: "/wp-content/uploads/**",
      },
      // Photos uploaded through the admin panel
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  /**
   * The shop's old URLs have to keep working the day the apex moves here.
   * Product permalinks already match (/product/<slug>), but the category,
   * shop and cart paths do not, and Google has years of them indexed.
   *
   * These are 302s on purpose. A 301 is cached hard by browsers and search
   * engines, so if the switch had to be rolled back, visitors would keep
   * being sent to /collectie on a site that has no such page — a rollback
   * you cannot actually undo. Set PERMANENT_REDIRECTS=1 once the move has
   * settled and they become 301s, which is what SEO wants long term.
   */
  async redirects() {
    const permanent = process.env.PERMANENT_REDIRECTS === "1";
    return [
      { source: "/product-category/:slug*", destination: "/collectie/:slug*", permanent },
      { source: "/winkel", destination: "/collectie", permanent },
      { source: "/winkel/:path*", destination: "/collectie", permanent },
      { source: "/winkelwagen", destination: "/cart", permanent },
      { source: "/shop", destination: "/collectie", permanent },

      // The published WordPress pages this app has no answer for. Without
      // these they become 404s the moment the apex moves, and /tiktok is
      // the address handed out on TikTok itself.
      //
      // Where this app has the same subject covered, it wins; where it
      // does not, the page stays on WordPress exactly as it reads today.
      // Those stay 302 whatever PERMANENT_REDIRECTS says, because they
      // are a hand-off to be undone once each page is rebuilt here, not
      // an address change to teach Google.
      { source: "/retouren", destination: "/retourbeleid", permanent },
      { source: "/mega-zomer-sale", destination: "/collectie", permanent },
      { source: "/veilig-betalen", destination: `${WP_HOST}/veilig-betalen/`, permanent: false },
      { source: "/veilig-betalen-2", destination: `${WP_HOST}/veilig-betalen-2/`, permanent: false },
      { source: "/tiktok", destination: `${WP_HOST}/tiktok/`, permanent: false },
      // Customer accounts and their order history live in WooCommerce.
      { source: "/mijn-account", destination: `${WP_HOST}/mijn-account/`, permanent: false },
      { source: "/mijn-account/:path*", destination: `${WP_HOST}/mijn-account/:path*`, permanent: false },

      // wp-admin has to land on WordPress, wherever it now lives.
      { source: "/wp-admin", destination: `${WP_HOST}/wp-admin`, permanent: false },
      { source: "/wp-admin/:path*", destination: `${WP_HOST}/wp-admin/:path*`, permanent: false },
      { source: "/wp-login.php", destination: `${WP_HOST}/wp-login.php`, permanent: false },
    ];
  },

  /**
   * Every product photo in WooCommerce is an absolute URL on whatever host
   * WordPress runs. Years of them point at the apex, and the moment that
   * apex is this app they would all 404. Passing them through keeps every
   * old image, feed and cached page alive.
   */
  async rewrites() {
    return [
      { source: "/wp-content/:path*", destination: `${WP_HOST}/wp-content/:path*` },
      { source: "/wp-includes/:path*", destination: `${WP_HOST}/wp-includes/:path*` },
      { source: "/wp-json/:path*", destination: `${WP_HOST}/wp-json/:path*` },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
