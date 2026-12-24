import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { HeroSection } from "@/components/home/HeroSection";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { PortfolioPreview } from "@/components/home/PortfolioPreview";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { InstagramSection } from "@/components/home/InstagramSection";
import { CTASection } from "@/components/home/CTASection";
import { pageMetadata } from "@/lib/site";

// Revalidate every hour so PortfolioPreview reflects new gallery uploads
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Makeup Artist in Chennai | Artistry by Mridhula",
  absoluteTitle: true,
  description:
    "Bridal, reception, engagement and party makeup, hairstyling and saree draping in Chennai by Vijayalakshmi. On location. Enquire on WhatsApp.",
  socialDescription:
    "Bridal, reception, engagement and party makeup, hairstyling and saree draping in Chennai by Vijayalakshmi.",
  path: "/",
});

export default async function HomePage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }]} />
      <HeroSection />
      <ServicesPreview />
      <PortfolioPreview />
      <TestimonialsSection />
      <FAQSection />
      <InstagramSection />
      <CTASection />
    </>
  );
}
