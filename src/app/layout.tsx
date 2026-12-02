import type { Metadata } from "next";
import { Barlow_Condensed, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { ShopOfflineBanner } from "@/components/ShopOfflineBanner";
import { Footer } from "@/components/Footer";
import { WhatsAppBubble } from "@/components/WhatsAppBubble";
import { FlyToCart } from "@/components/cart/FlyToCart";
import { DealCelebration } from "@/components/cart/DealMeter";
import { CartDrawer, CartDrawerProvider } from "@/components/cart/CartDrawer";
import { DealPopup } from "@/components/DealPopup";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-condensed",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700"],
});

import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: {
    default: "HOODFASH, Nr.1 in premium streetwear",
    template: "%s | HOODFASH",
  },
  description:
    "Premium designer kleding van Dior, Gucci, Moncler, Louis Vuitton en meer. 4 Halen = 3 Betalen. Binnen 2 werkdagen in huis.",
  /**
   * Every canonical link, og:url and relative og:image resolves against
   * this. It pointed at the Vercel preview domain, so each page on
   * hoodfash.com was telling Google its real home was another site.
   */
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: "HOODFASH",
    url: SITE_URL,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      className={`${barlowCondensed.variable} ${inter.variable} ${playfair.variable} antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-bone text-ink">
        <CartProvider>
          <CartDrawerProvider>
            <Header />

            <main className="flex-1" style={{ paddingTop: "var(--hdr-stack)" }}>
              <ShopOfflineBanner />
              {children}
            </main>

            <Footer />

            <CartDrawer />
            <FlyToCart />
            <DealCelebration />
            <DealPopup />
            <WhatsAppBubble />
          </CartDrawerProvider>
        </CartProvider>
      </body>
    </html>
  );
}
