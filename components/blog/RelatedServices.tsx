import Link from "next/link";
import { servicePath, type ServiceContent } from "@/lib/services";

/**
 * "Related services" block for a blog post. Plain <Link> (rendered as <a href>)
 * so the links are crawlable. Renders nothing when there are no services.
 */
export function RelatedServices({ services }: { services: ServiceContent[] }) {
  if (services.length === 0) return null;

  return (
    <section className="mt-14 border-t border-border pt-10" aria-labelledby="related-services-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        From This Article
      </p>
      <h2
        id="related-services-heading"
        className="mt-1 font-serif text-2xl font-semibold text-foreground"
      >
        Related Services
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {services.map((svc) => (
          <li key={svc.slug}>
            <Link
              href={servicePath(svc.slug)}
              className="group block h-full rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
            >
              <span className="font-serif text-lg font-semibold text-foreground group-hover:text-primary">
                {svc.title}
              </span>
              <span className="mt-1.5 block text-sm text-muted-foreground">
                {svc.cardSummary}
              </span>
              <span className="mt-3 inline-block text-sm font-semibold text-primary">
                View service details <span aria-hidden="true">&rarr;</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
