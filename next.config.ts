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

      // WordPress's published pages. /veilig-betalen, /tiktok and
      // /mijn-account are now pages of this app, so they are not listed
      // here at all; what remains are the ones this app answers under a
      // different name.
      { source: "/retouren", destination: "/retourbeleid", permanent },
      { source: "/mega-zomer-sale", destination: "/collectie", permanent },
      // WordPress had the same Veilig Betalen text twice.
      { source: "/veilig-betalen-2", destination: "/veilig-betalen", permanent },
      // WooCommerce's account sub-pages: there are no accounts to serve,
      // so each one lands on the order lookup that replaced them.
      //
      // `:path+` and not `:path*`: the star also matches no segments at
      // all, which made /mijn-account redirect to itself for ever.
      { source: "/mijn-account/:path+", destination: "/mijn-account", permanent },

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
