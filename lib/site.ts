import type { Metadata } from "next";

/**
 * Single source of truth for site identity and shared SEO metadata.
 * The preferred (canonical) host is www; the bare domain 308-redirects to it.
 */
export const SITE_URL = "https://www.artistrybymridhula.com";
export const SITE_NAME = "Artistry by Mridhula";

/** Stable JSON-LD @id of the single LocalBusiness entity — reference it, never redeclare it. */
export const BUSINESS_ID = `${SITE_URL}/#business`;

/** The artist. "Artistry by Mridhula" is the brand; Vijayalakshmi is the person. */
export const ARTIST_NAME = "Vijayalakshmi";
export const ARTIST_ROLE = "Founder and Makeup Artist";
export const ARTIST_BYLINE = `${ARTIST_NAME} – ${ARTIST_ROLE} at ${SITE_NAME}`;

/** Verified public Google links. */
export const GOOGLE_BUSINESS_PROFILE_URL = "https://share.google/Ax8Jz77SdxqmM9m32";
export const GOOGLE_REVIEW_URL = "https://share.google/xvGdcqSmRZQWQYTa3";

/**
 * Default social-sharing image for every page without its own (blog posts use
 * their cover image). Dimensions are the file's real dimensions (1200×630 JPG).
 */
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — bridal makeup artist in Chennai`,
} as const;

export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path === "/" ? "" : path}`;
}

interface PageMetadataInput {
  /** Page title WITHOUT the brand suffix (the root template appends it). */
  title: string;
  description: string;
  /** Path, e.g. "/about". */
  path: string;
  /** Use for the home page: title is used as-is (no template suffix). */
  absoluteTitle?: boolean;
  /** Overrides the Open Graph / Twitter title (defaults to the page title + brand). */
  socialTitle?: string;
  /** Overrides the Open Graph / Twitter description. */
  socialDescription?: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
}

/**
 * Builds complete page metadata. A page-level `openGraph` object REPLACES the
 * root one in Next.js, so every field (type, site name, locale, image) is set
 * here on every page to avoid silently dropping them.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  socialTitle,
  socialDescription,
  image = DEFAULT_OG_IMAGE,
}: PageMetadataInput): Metadata {
  const ogTitle = socialTitle ?? (absoluteTitle ? title : `${title} | ${SITE_NAME}`);
  const ogDescription = socialDescription ?? description;
  const ogImage = {
    url: image.url,
    ...(image.width && image.height ? { width: image.width, height: image.height } : {}),
    alt: image.alt ?? ogTitle,
  };
  const wide = image.width && image.height ? image.width / image.height >= 1.5 : false;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE_NAME,
      url: path,
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    twitter: {
      card: wide ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      images: [ogImage.url],
    },
  };
}
