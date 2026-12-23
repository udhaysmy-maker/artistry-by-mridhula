/**
 * Search-result (SEO) title and description overrides for specific blog posts.
 *
 * Blog titles and excerpts live in the database and double as the on-page
 * heading / structured-data text, so they are not edited here. These overrides
 * change ONLY the <title> and meta/social description of the listed slugs, to
 * keep them within typical search-result lengths. Any other post falls back to
 * its own title and excerpt. The title is shown with the " | Artistry by
 * Mridhula" suffix added by the root template.
 */
interface BlogSeo {
  title?: string;
  description?: string;
}

const BLOG_SEO: Record<string, BlogSeo> = {
  "how-to-choose-the-best-bridal-makeup-artist-in-chennai": {
    title: "Choose a Bridal Makeup Artist in Chennai",
    description:
      "How to choose a bridal makeup artist in Chennai: what to look for in a portfolio, makeup trial, techniques, products, hairstyling and saree draping.",
  },
  "bridal-skincare-timeline-before-wedding": {
    title: "Bridal Skincare Timeline: 3-Month Guide",
    description:
      "A bridal skincare timeline for glowing skin: what to do 3 months, 2 months, 1 month, 1 week and the day before your wedding, plus a final checklist.",
  },
  "perfect-bridal-makeup-look": {
    title: "How to Choose Your Bridal Makeup Look",
    description:
      "A guide to choosing your bridal makeup look based on your skin tone, wedding outfit, venue and personal preferences, from Artistry by Mridhula.",
  },
  "bridal-makeup-mistakes-chennai-brides": {
    title: "5 Chennai Bridal Makeup Mistakes to Avoid",
  },
};

export function getBlogSeo(slug: string): BlogSeo {
  return BLOG_SEO[slug] ?? {};
}
