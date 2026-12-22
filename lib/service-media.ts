import { getGalleryItems } from "@/lib/gallery";
import { SERVICES, type ServiceContent, type ServiceSlug } from "@/lib/services";
import { SITE_NAME } from "@/lib/site";

export interface ServiceImage {
  src: string;
  alt: string;
}

export interface ServiceMedia {
  hero: ServiceImage | null;
  portfolio: ServiceImage[];
  /** True when the images come from the real gallery (not the local fallback). */
  fromGallery: boolean;
}

/**
 * Descriptive alt text. A gallery title is used only when it adds information;
 * file names, numbers and titles that merely restate the service/category are
 * replaced by a generic description, numbered so images on a page differ.
 */
function altFor(service: ServiceContent, title: string | null | undefined, n: number): string {
  const t = (title ?? "").trim();
  const generic = `${service.name} by ${SITE_NAME} in Chennai`;
  const words = t.split(/\s+/).filter(Boolean);
  const restates = new RegExp(
    `^(${service.galleryCategory}|${service.name}|${service.eyebrow})( look| looks| makeup| style| photo| image)?\\s*\\d*$`,
    "i",
  ).test(t);
  const poor =
    words.length < 3 ||
    restates ||
    /\.(jpe?g|png|webp)$/i.test(t) ||
    /^(img|dsc|image|photo|screenshot)/i.test(t) ||
    /^\d/.test(t);
  return poor ? `${generic} — look ${n}` : `${t} — ${generic}`;
}

/**
 * One gallery query for all services (the same source the /gallery page uses).
 * Falls back to the bundled local photos when the gallery is unavailable or
 * has nothing in a service's category. Never invents images.
 */
export async function getServiceMedia(): Promise<Record<ServiceSlug, ServiceMedia>> {
  let rows: Awaited<ReturnType<typeof getGalleryItems>> = [];
  try {
    rows = await getGalleryItems();
  } catch {
    rows = [];
  }

  const out = {} as Record<ServiceSlug, ServiceMedia>;
  for (const service of SERVICES) {
    const items = rows.filter((r) => r.category === service.galleryCategory);
    if (items.length > 0) {
      const first = items[0];
      const hero: ServiceImage = {
        src: first.original_webp_url ?? first.image_url,
        alt: altFor(service, first.title, 1),
      };
      // The hero already shows the first item; show the rest, but only if there
      // are enough for a sensible grid.
      const rest = items.slice(1, 7);
      out[service.slug] = {
        hero,
        portfolio: (rest.length >= 2 ? rest : []).map((r, i) => ({
          src: r.thumbnail_webp_url ?? r.thumbnail_url ?? r.image_url,
          alt: altFor(service, r.title, i + 2),
        })),
        fromGallery: true,
      };
    } else {
      out[service.slug] = {
        hero: service.fallbackImage,
        portfolio: [],
        fromGallery: false,
      };
    }
  }
  return out;
}
