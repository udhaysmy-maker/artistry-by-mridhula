import Image from "next/image";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { pickContactPhone, whatsappLink } from "@/lib/contact";
import { getServiceMedia } from "@/lib/service-media";
import {
  SERVICES,
  SERVICE_AREAS,
  servicePath,
  type ServiceContent,
} from "@/lib/services";
import { getSettings } from "@/lib/settings";
import { BUSINESS_ID, SITE_NAME, absoluteUrl } from "@/lib/site";

const PRIMARY_BTN =
  "inline-flex items-center justify-center rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90";
const WHATSAPP_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90";

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function Heading({ eyebrow, children }: { eyebrow?: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground md:text-4xl">
        {children}
      </h2>
    </div>
  );
}

/** Reusable landing-page template. One per service, all content from lib/services.ts. */
export async function ServiceLanding({ service }: { service: ServiceContent }) {
  const [settings, media] = await Promise.all([getSettings(), getServiceMedia()]);
  const waHref = whatsappLink(pickContactPhone(settings), service.whatsappMessage);
  const mine = media[service.slug];
  const related = service.related
    .map((slug) => SERVICES.find((s) => s.slug === slug))
    .filter((s): s is ServiceContent => Boolean(s));

  const url = absoluteUrl(servicePath(service.slug));
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    serviceType: service.schemaServiceType,
    description: service.schemaDescription,
    url,
    // References the one site-wide LocalBusiness (app/layout.tsx) — never redeclared.
    provider: { "@type": "BeautySalon", "@id": BUSINESS_ID, name: SITE_NAME },
    areaServed: [
      { "@type": "City", name: "Chennai" },
      { "@type": "State", name: "Tamil Nadu" },
      { "@type": "City", name: "Bangalore" },
      { "@type": "City", name: "Tirupati" },
    ],
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const cta = (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      {waHref && (
        <a href={waHref} target="_blank" rel="noopener noreferrer" className={WHATSAPP_BTN}>
          <WhatsAppIcon />
          Enquire on WhatsApp
        </a>
      )}
      <Link href="/book" className={PRIMARY_BTN}>
        Book Your Appointment
      </Link>
    </div>
  );

  return (
    <div>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
          { name: service.name, href: servicePath(service.slug) },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* A. Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-8 md:pt-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="hover:text-primary">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/services" className="hover:text-primary">Services</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-foreground">{service.name}</li>
          </ol>
        </nav>

        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              {service.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-foreground md:text-5xl">
              {service.h1}
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">{service.lead}</p>
            <div className="mt-8">{cta}</div>
            <p className="mt-4 text-sm text-muted-foreground">
              On-location service in Chennai and across Tamil Nadu, Bangalore and Tirupati.
            </p>
          </div>
          {mine.hero && (
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-secondary shadow-sm">
              <Image
                src={mine.hero.src}
                alt={mine.hero.alt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          )}
        </div>
      </section>

      {/* B. Introduction */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-3">
            <Heading eyebrow="About this service">{service.introHeading}</Heading>
            <div className="space-y-4 leading-relaxed text-muted-foreground">
              {service.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="rounded-3xl bg-secondary/50 p-7 md:col-span-2">
            <h3 className="font-serif text-xl font-semibold text-foreground">
              {service.occasionsHeading}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {service.occasions.map((o) => (
                <li key={o} className="flex items-start gap-2.5 text-sm text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {o}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* C. What is included */}
      <section className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <Heading eyebrow="What you get">{service.includedHeading}</Heading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {service.included.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-sm text-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            Pricing varies with location, event duration and group size. Please{" "}
            <Link href="/contact" className="font-medium text-primary hover:underline">contact us</Link>{" "}
            for a quote.
          </p>
        </div>
      </section>

      {/* D. Approach */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <Heading eyebrow="Our approach">{service.approachHeading}</Heading>
        <p className="-mt-4 mb-8 max-w-2xl text-muted-foreground">{service.approachIntro}</p>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {service.approach.map((step, i) => (
            <li key={step.title} className="rounded-3xl border border-border bg-card p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary font-serif text-lg font-semibold text-primary">
                {i + 1}
              </span>
              <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* E. Portfolio */}
      {mine.portfolio.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <Heading eyebrow="Portfolio">{service.name} — recent work</Heading>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {mine.portfolio.map((img, i) => (
              <li key={`${img.src}-${i}`} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-secondary">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link href="/gallery" className="text-sm font-semibold text-primary hover:underline">
              View the full gallery &rarr;
            </Link>
          </p>
        </section>
      )}

      {/* F. Service area */}
      <section className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <Heading eyebrow="Service area">On location, where you need us</Heading>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            {service.areaNote} We travel to you — your venue, hotel or home — rather
            than operating from a salon, and we do not have physical branches.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {SERVICE_AREAS.map((a) => (
              <li
                key={a}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground"
              >
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* G. FAQs */}
      <section className="mx-auto max-w-3xl px-5 py-16">
        <Heading eyebrow="FAQs">{service.name} questions answered</Heading>
        <div className="space-y-3">
          {service.faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-border bg-card px-6 py-4 open:bg-secondary/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground">
                <h3 className="text-base font-medium">{f.q}</h3>
                <span className="shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Related services + internal links */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <Heading eyebrow="Explore more">Related services</Heading>
        <ul className="grid gap-4 sm:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <Link
                href={servicePath(r.slug)}
                className="block h-full rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-lg"
              >
                <h3 className="font-serif text-xl font-semibold text-foreground">{r.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{r.cardSummary}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-primary">
                  View details &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-foreground">
          See all <Link href="/services" className="font-medium text-primary hover:underline">services</Link>,
          browse the <Link href="/gallery" className="font-medium text-primary hover:underline">gallery</Link>, or{" "}
          <Link href="/contact" className="font-medium text-primary hover:underline">get in touch</Link>.
        </p>
      </section>

      {/* H. Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-3xl bg-secondary/60 px-6 py-12 text-center">
          <h2 className="font-serif text-3xl font-semibold text-foreground">
            Enquire about {service.name.toLowerCase()}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Tell us your date, venue and what you have in mind. We respond to
            enquiries within 24 hours.
          </p>
          <div className="mt-7 flex justify-center">{cta}</div>
        </div>
      </section>
    </div>
  );
}
