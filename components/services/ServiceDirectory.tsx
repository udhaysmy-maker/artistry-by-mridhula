import Image from "next/image";
import Link from "next/link";
import { getServiceMedia } from "@/lib/service-media";
import { SERVICES, servicePath } from "@/lib/services";

/** Card grid linking to the individual service landing pages. */
export async function ServiceDirectory() {
  const media = await getServiceMedia();
  return (
    <section aria-labelledby="service-directory-heading" className="mx-auto max-w-6xl px-5 pb-16">
      <h2 id="service-directory-heading" className="sr-only">
        Our services
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => {
          const hero = media[s.slug].hero;
          return (
            <li key={s.slug}>
              <Link
                href={servicePath(s.slug)}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full bg-secondary">
                  {hero && (
                    <Image
                      src={hero.src}
                      alt={hero.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-2xl font-semibold text-foreground">{s.name}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.cardSummary}</p>
                  <span className="mt-4 text-sm font-semibold text-primary">View details &rarr;</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
