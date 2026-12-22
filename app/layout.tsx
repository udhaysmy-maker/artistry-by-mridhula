import type { Metadata } from "next";
import { Cormorant_Garamond, Karla } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButtonServer } from "@/components/home/WhatsAppButtonServer";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { getSettings } from "@/lib/settings";
import {
  ARTIST_NAME,
  ARTIST_ROLE,
  BUSINESS_ID,
  DEFAULT_OG_IMAGE,
  GOOGLE_BUSINESS_PROFILE_URL,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const karla = Karla({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-karla",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
  title: {
    default: "Artistry by Mridhula — Bridal Makeup Artist in Chennai",
    template: "%s | Artistry by Mridhula",
  },
  description:
    "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions. Book Artistry by Mridhula for your perfect bridal look.",
  keywords: [
    "bridal makeup artist Chennai",
    "wedding makeup Chennai",
    "South Indian bridal makeup",
    "Professional bridal makeup",
    "makeup artist Chennai",
    "Artistry by Mridhula",
  ],
  authors: [{ name: ARTIST_NAME }],
  creator: "Artistry by Mridhula",
  publisher: "Artistry by Mridhula",
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Artistry by Mridhula — Bridal Makeup Artist in Chennai",
    description:
      "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Artistry by Mridhula — Bridal Makeup Artist in Chennai",
    description:
      "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

/**
 * LocalBusiness structured data — the ONE LocalBusiness entity for the site
 * (stable @id; other schema blocks reference it instead of redeclaring it).
 * Phone, email and social profiles come from the business settings
 * (admin → Settings), the same source as every CTA. Empty values are omitted.
 *
 * Deliberately NOT included (no verified data): street address, coordinates,
 * opening hours, price range, ratings or reviews. The business is a
 * service-area (on-location) business, not a set of physical branches.
 */
async function buildLocalBusinessJsonLd() {
  const s = await getSettings();
  const sameAs = [
    ...new Set(
      [s.instagram_url, s.facebook_url, s.youtube_url, GOOGLE_BUSINESS_PROFILE_URL]
        .map((u) => u.trim())
        .filter(Boolean),
    ),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "BeautySalon"],
        "@id": BUSINESS_ID,
        name: s.business_name || SITE_NAME,
        description:
          "Bridal makeup, hairstyling and saree draping by Vijayalakshmi, founder and makeup artist at Artistry by Mridhula. On-location service in Chennai and across Tamil Nadu, with travel to Bangalore, Tirupati and other locations within about 400 km of Chennai.",
        url: SITE_URL,
        ...(s.phone.trim() && { telephone: s.phone.trim() }),
        ...(s.email.trim() && { email: s.email.trim() }),
        image: absoluteUrl(DEFAULT_OG_IMAGE.url),
        logo: absoluteUrl("/logo.png"),
        founder: {
          "@type": "Person",
          name: ARTIST_NAME,
          jobTitle: ARTIST_ROLE,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Chennai",
          addressRegion: "Tamil Nadu",
          addressCountry: "IN",
        },
        areaServed: [
          { "@type": "City", name: "Chennai" },
          { "@type": "State", name: "Tamil Nadu" },
          { "@type": "City", name: "Bangalore" },
          { "@type": "City", name: "Tirupati" },
        ],
        ...(sameAs.length > 0 && { sameAs }),
      },
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = await buildLocalBusinessJsonLd();

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${karla.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Suspense>
          <Footer />
        </Suspense>
        <Suspense>
          <WhatsAppButtonServer />
        </Suspense>
        <GoogleAnalytics />
        <MetaPixel />
      </body>
    </html>
  );
}
