import { SERVICES, type ServiceContent, type ServiceSlug } from "@/lib/services";

/**
 * Which service landing pages are genuinely relevant to a blog post.
 *
 * Deliberately conservative: only the post's TITLE and EXCERPT are checked
 * (never the body, where the shared consultation CTA and FAQ boilerplate would
 * match every article). A post that matches nothing gets no section.
 * At most MAX_LINKS services are returned, in the order they are listed here.
 */
const MAX_LINKS = 3;

const RULES: ReadonlyArray<{ slug: ServiceSlug; pattern: RegExp }> = [
  { slug: "bridal-makeup-chennai", pattern: /bridal make-?up|wedding make-?up|bridal look|bridal makeover/i },
  { slug: "reception-makeup-chennai", pattern: /reception/i },
  { slug: "engagement-makeup-chennai", pattern: /engagement/i },
  { slug: "party-makeup-chennai", pattern: /party (make-?up|look)/i },
  { slug: "hairstyling-chennai", pattern: /hair ?styl|hairstyle|hair ?do\b|bridal hair/i },
  { slug: "saree-draping-chennai", pattern: /saree|sari\b|draping|madisar|pattu/i },
];

export function getRelatedServices(post: {
  title: string;
  excerpt: string | null;
}): ServiceContent[] {
  const text = `${post.title} ${post.excerpt ?? ""}`;
  const slugs = RULES.filter((r) => r.pattern.test(text))
    .map((r) => r.slug)
    .slice(0, MAX_LINKS);
  return slugs
    .map((slug) => SERVICES.find((s) => s.slug === slug))
    .filter((s): s is ServiceContent => Boolean(s));
}
