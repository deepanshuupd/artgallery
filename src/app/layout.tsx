import type { Metadata } from "next";
import localFont from "next/font/local";

import "./globals.css";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { brand } from "@/lib/brand";
import { getSiteUrl } from "@/lib/site";
import { homeTitle, homeDescription, returnPolicySchema } from "@/lib/seo";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { PhotoSkeletons } from "@/components/layout/photo-skeletons";
import { RouteSkeleton } from "@/components/layout/route-skeleton";
import { ShopChrome } from "@/components/layout/shop-chrome";
import { getWhatsAppBusinessNumber } from "@/lib/whatsapp";
import { offerActive } from "@/lib/shop-offer";
import { OfferEnd } from "@/components/offer/offer-timer";
import { OfferStrip } from "@/components/offer/offer-strip";

// Self-hosted so builds never depend on fetching Google Fonts. Files are
// Google Fonts sources subset to Latin + ₹ (and Devanagari for Tiro), limited
// to the weights used; licences are in ./fonts/OFL-*.txt.
const cormorantGaramond = localFont({
  src: "./fonts/cormorant-garamond-latin.woff2",
  variable: "--font-heading",
  weight: "500 700",
  adjustFontFallback: "Times New Roman",
});

const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-body",
  weight: "400 700",
});

const tiroDevanagari = localFont({
  src: "./fonts/tiro-devanagari-hindi.woff2",
  variable: "--font-devanagari",
  weight: "400",
  // Only a few Hindi words use it, none in the first screen of the shop. Loading it on demand
  // leaves a phone's first moments to the hero photo and the English text.
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const siteUrl = getSiteUrl();
// The public WhatsApp number shown across the site, with its country code.
const whatsappNumber = getWhatsAppBusinessNumber();

const siteDescription = homeDescription;

const siteKeywords = [
  "Aipan art Uttarakhand",
  "handmade Aipan gifts",
  "Pahadi handmade gifts",
  "Kumaoni gifts online",
  "Uttarakhand souvenirs",
  "Pithoragarh handmade gifts",
  "personalized Uttarakhand gifts",
];

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: "%s · KumaonRang",
  },
  description: siteDescription,
  keywords: siteKeywords,
  alternates: { canonical: siteUrl },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: brand.name,
    title: homeTitle,
    description: siteDescription,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const newYear = offerActive();
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body
        className={`${cormorantGaramond.variable} ${manrope.variable} ${tiroDevanagari.variable} min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)] antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([{
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${siteUrl}#business`,
              name: brand.name,
              description: siteDescription,
              url: siteUrl,
              logo: `${siteUrl}/brand/kumaonrang-logo-v3.png`,
              areaServed: "India",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Pithoragarh",
                addressRegion: "Uttarakhand",
                addressCountry: "IN",
              },
              sameAs: ["https://www.instagram.com/kumaonrang/", "https://www.pinterest.com/snehaupadhyay168/", "https://www.reddit.com/user/KumaonRang/"],
              founder: { "@type": "Person", name: "Sneha", url: `${siteUrl}/about` },
              ...(whatsappNumber ? { contactPoint: {
                "@type": "ContactPoint", contactType: "customer service",
                telephone: `+${whatsappNumber}`, availableLanguage: ["en", "hi"],
                areaServed: "IN",
              } } : {}),
              // Google's URL-based policy option preserves the full damage and
              // statutory-rights wording without inventing a return window.
              hasMerchantReturnPolicy: returnPolicySchema(),
            }, {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": `${siteUrl}#website`,
              name: brand.name,
              alternateName: ["Kumaon Rang"],
              url: siteUrl,
              inLanguage: "en-IN",
              publisher: { "@id": `${siteUrl}#business` },
            }]).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <CartProvider>
        {newYear && <OfferEnd />}
        <ShopChrome>{newYear && <OfferStrip />}<SiteHeader /></ShopChrome>
        <div id="main-content" tabIndex={-1}>{children}</div>
        <ShopChrome><SiteFooter /></ShopChrome>
        <CartDrawer />
        <RouteSkeleton /><PhotoSkeletons />
        {process.env.VERCEL === "1" && <SiteAnalytics />}
        </CartProvider>
      </body>
    </html>
  );
}
