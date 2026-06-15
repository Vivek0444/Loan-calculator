import type { Metadata } from "next";
import { FadeIn } from "@/components/marketing/fade-in";
import { EmiCalculatorForm } from "@/components/calculators/emi-calculator-form";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `EMI Calculator - ${SITE.name}`,
  description:
    "Calculate your monthly EMI, total interest and total payment for any loan amount, interest rate and tenure.",
  alternates: {
    canonical: "/calculators/emi-calculator",
  },
};

export default function EmiCalculatorPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <h1 className="text-display font-bold text-foreground">EMI Calculator</h1>
          <p className="mt-3 text-body text-muted-foreground">
            Estimate your monthly instalment, total interest and total payment for any loan.
          </p>
        </div>
      </FadeIn>
      <FadeIn delay={0.05}>
        <div className="mt-10">
          <EmiCalculatorForm />
        </div>
      </FadeIn>
      <FadeIn delay={0.1}>
        <p className="mt-8 text-center text-xs text-muted-foreground">
          This calculator is for illustration only and does not constitute a loan offer. Actual
          EMI, interest rate and tenure depend on the lender&apos;s assessment of your
          application.
        </p>
      </FadeIn>
    </section>
  );
}
