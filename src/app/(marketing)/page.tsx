import type { Metadata } from "next";
import { AiFeaturesSection } from "@/components/marketing/ai-features-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { LoanCategoriesSection } from "@/components/marketing/loan-categories-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import { TrustBar } from "@/components/marketing/trust-bar";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `${SITE.name} - ${SITE.tagline}`,
  description: SITE.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${SITE.name} - ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <LoanCategoriesSection />
      <HowItWorks />
      <AiFeaturesSection />
      <TestimonialsSection />
      <FaqSection />
    </>
  );
}
