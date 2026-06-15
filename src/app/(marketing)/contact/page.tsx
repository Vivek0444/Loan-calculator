import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/marketing/fade-in";
import { ContactForm } from "@/components/marketing/contact-form";
import { GRIEVANCE_OFFICER, SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `Contact us - ${SITE.name}`,
  description: `Get in touch with the ${SITE.name} team for support, partnership or media queries.`,
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-display font-bold text-foreground">Contact us</h1>
        <p className="mt-3 max-w-2xl text-body text-muted-foreground">
          Have a question about an application, a partnership enquiry or feedback for us? Send us
          a message and our team will get back to you.
        </p>
      </FadeIn>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <FadeIn delay={0.05} className="space-y-4 lg:col-span-1">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 size-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Email</p>
              <p className="text-sm text-muted-foreground">support@loanpilot.ai</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 size-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Phone</p>
              <p className="text-sm text-muted-foreground">{GRIEVANCE_OFFICER.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Office</p>
              <p className="text-sm text-muted-foreground">{GRIEVANCE_OFFICER.address}</p>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-2">
          <ContactForm />
        </FadeIn>
      </div>
    </section>
  );
}
