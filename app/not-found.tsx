import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

const secondaryLink =
  "inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 text-center md:py-28">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground md:text-5xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
        The page you were looking for may have moved or no longer exists. You can
        head back to the homepage, browse our services, or get in touch and
        we&apos;ll be happy to help.
      </p>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/book"
          className="inline-flex w-full items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
        >
          Book Your Appointment
        </Link>
        <Link href="/contact" className={`${secondaryLink} w-full sm:w-auto`}>
          Contact Us
        </Link>
      </div>

      <nav
        aria-label="Helpful pages"
        className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-semibold text-primary"
      >
        <Link href="/" className="hover:underline">Homepage</Link>
        <Link href="/services" className="hover:underline">All Services</Link>
        <Link href="/contact" className="hover:underline">Contact</Link>
      </nav>
    </section>
  );
}
