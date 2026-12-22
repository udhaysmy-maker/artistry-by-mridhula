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

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://artistrybymridhula.com";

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
  metadataBase: new URL(BASE_URL),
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
    "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions. Book Mridhula for your perfect bridal look.",
  keywords: [
    "bridal makeup artist Chennai",
    "wedding makeup Chennai",
    "South Indian bridal makeup",
    "Professional bridal makeup",
    "makeup artist Chennai",
    "Artistry by Mridhula",
  ],
  authors: [{ name: "Mridhula" }],
  creator: "Artistry by Mridhula",
  publisher: "Artistry by Mridhula",
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "Artistry by Mridhula",
    title: "Artistry by Mridhula — Bridal Makeup Artist in Chennai",
    description:
      "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions.",
    images: [
      {
        url: "/about-2.png",
        width: 1200,
        height: 630,
        alt: "Artistry by Mridhula — Bridal Makeup Artist",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Artistry by Mridhula — Bridal Makeup Artist in Chennai",
    description:
      "Professional bridal makeup artist in Chennai. Timeless, glowing looks for weddings, engagements, and special occasions.",
    images: ["/about-2.png"],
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
 * LocalBusiness structured data. Phone, email and social profiles come from the
 * business settings (admin → Settings) — the same source as every CTA — so the
 * metadata can never disagree with what visitors see. Empty values are omitted.
 */
async function buildLocalBusinessJsonLd() {
  const s = await getSettings();
  const sameAs = [s.instagram_url, s.facebook_url, s.youtube_url]
    .map((u) => u.trim())
    .filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "BeautySalon"],
        "@id": `${BASE_URL}/#business`,
        name: s.business_name || "Artistry by Mridhula",
        description:
          "Professional bridal makeup artist in Chennai offering wedding makeup, engagement looks, and special occasion artistry.",
        url: BASE_URL,
        ...(s.phone.trim() && { telephone: s.phone.trim() }),
        ...(s.email.trim() && { email: s.email.trim() }),
        image: "https://www.artistrybymridhula.com/about-2.png",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Chennai",
          addressRegion: "Tamil Nadu",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 13.0827,
          longitude: 80.2707,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "09:00",
            closes: "20:00",
          },
        ],
        priceRange: "₹₹₹",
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
