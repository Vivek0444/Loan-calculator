import type { Metadata } from "next";
import { FadeIn } from "@/components/marketing/fade-in";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy - ${SITE.name}`,
  description: `How ${SITE.name} collects, uses, stores and protects your personal information.`,
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-display font-bold text-foreground">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: 13 June 2026</p>

        <div className="prose mt-6 space-y-6 text-sm text-muted-foreground">
          <section>
            <h2 className="text-h3 text-foreground">1. What we collect</h2>
            <p>
              When you use {SITE.name} to check your loan eligibility, we collect information you
              provide directly, including your name, contact details, date of birth, employment,
              income, expenses, existing loans and banking details. We also record whether you
              have an Aadhaar number available - we never collect or store your raw Aadhaar
              number.
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">2. How we use your information</h2>
            <p>
              We use your information to calculate an indicative eligibility result, match you
              with lender products that fit your profile, and - only with your explicit consent -
              share your details with the lenders whose offers you choose to pursue.
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">3. Consent</h2>
            <p>
              We ask for your consent before storing your information and before sharing it with
              any partner lender. You can withdraw consent at any time by contacting us, though
              this may affect our ability to process applications you have already started.
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">4. Data security</h2>
            <p>
              Your data is encrypted in transit and at rest. Access is restricted to authorised
              staff and the specific lenders you have consented to share your information with,
              enforced through database-level access controls.
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">5. Data retention and erasure</h2>
            <p>
              We retain your information for as long as needed to provide our services and meet
              regulatory requirements. You may request access to, correction of, or erasure of
              your personal data by writing to our Grievance Officer (see the Grievance Redressal
              page).
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">6. Third parties</h2>
            <p>
              We share your information with partner lenders only after you provide explicit
              consent for a specific application. We do not sell your personal information to
              third parties.
            </p>
          </section>
          <section>
            <h2 className="text-h3 text-foreground">7. Contact</h2>
            <p>
              For privacy-related questions, contact us at privacy@loanpilot.ai or via the
              Grievance Redressal page.
            </p>
          </section>
        </div>
      </FadeIn>
    </section>
  );
}
