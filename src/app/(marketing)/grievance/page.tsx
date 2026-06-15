import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { FadeIn } from "@/components/marketing/fade-in";
import { GRIEVANCE_OFFICER, SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `Grievance Redressal - ${SITE.name}`,
  description: `How to escalate a complaint or grievance about ${SITE.name} or a partner lender.`,
  alternates: {
    canonical: "/grievance",
  },
};

export default function GrievancePage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-display font-bold text-foreground">Grievance Redressal</h1>
        <div className="prose mt-6 space-y-6 text-sm text-muted-foreground">
          <p>
            If you have a complaint about {SITE.name}&apos;s platform or services, please reach
            out to our Grievance Officer first. We aim to acknowledge complaints within 2
            business days and resolve them within 30 days.
          </p>

          <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-h3 text-foreground">{GRIEVANCE_OFFICER.title}</h2>
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="font-medium text-foreground">Name:</dt>
                <dd>{GRIEVANCE_OFFICER.name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-foreground">Email:</dt>
                <dd>{GRIEVANCE_OFFICER.email}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-foreground">Phone:</dt>
                <dd>{GRIEVANCE_OFFICER.phone}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-foreground">Address:</dt>
                <dd>{GRIEVANCE_OFFICER.address}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">{GRIEVANCE_OFFICER.note}</p>
          </div>

          <section>
            <h2 className="text-h3 text-foreground">Complaints about a lender</h2>
            <p>
              If your complaint is about a loan you took with one of our partner Lenders, please
              first contact that Lender&apos;s own grievance redressal mechanism. If you are not
              satisfied with their response, you can also reach out to us and we will help
              escalate the matter.
            </p>
          </section>

          <section>
            <h2 className="text-h3 text-foreground">Reserve Bank of India - Complaint Management System</h2>
            <p>
              If your complaint remains unresolved after 30 days, or if you are not satisfied
              with the resolution, you may escalate it to the Reserve Bank of India via the RBI
              Complaint Management System (CMS).
            </p>
            <a
              href="https://cms.rbi.org.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              cms.rbi.org.in
              <ExternalLink className="size-3.5" />
            </a>
          </section>
        </div>
      </FadeIn>
    </section>
  );
}
