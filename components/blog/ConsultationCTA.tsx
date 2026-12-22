import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { pickContactPhone, whatsappLink, WHATSAPP_MESSAGES } from "@/lib/contact";

function SparkleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M12 2l1.09 4.26L17 7l-3.91.74L12 12l-1.09-4.26L7 7l3.91-.74L12 2zM5.5 10l.63 2.47L8 13l-1.87.53L5.5 16l-.63-2.47L3 13l1.87-.53L5.5 10zM18.5 10l.63 2.47L21 13l-1.87.53L18.5 16l-.63-2.47L16 13l1.87-.53L18.5 10z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export async function ConsultationCTA() {
  const settings = await getSettings();
  const whatsappUrl = whatsappLink(pickContactPhone(settings), WHATSAPP_MESSAGES.blog);

  return (
    <section
      className="relative mt-14 overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-rose-500 px-8 py-12 text-center"
      aria-labelledby="cta-heading"
    >
      {/* Decorative circles */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-white/8" aria-hidden="true" />

      <div className="relative">
        <div className="flex items-center justify-center gap-2 text-white/80">
          <SparkleIcon />
          <p className="text-sm font-semibold uppercase tracking-[0.18em]">
            Planning Your Wedding Look?
          </p>
          <SparkleIcon />
        </div>

        <h2
          id="cta-heading"
          className="mt-3 font-serif text-2xl font-semibold text-white md:text-3xl"
        >
          Book a Bridal Makeup Consultation
          <br className="hidden sm:block" />
          <span className="text-white/85"> with Artistry by Mridhula</span>
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm text-white/75 leading-relaxed">
          Get expert guidance for your bridal look — from skin prep to the final
          touch. Limited dates available for 2025–2026 weddings.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
          )}
          <Link
            href="/book"
            className="inline-flex items-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-primary shadow-lg transition-opacity hover:opacity-90"
          >
            Book a Consultation
          </Link>
        </div>
      </div>
    </section>
  );
}
