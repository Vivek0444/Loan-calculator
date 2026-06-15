"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { runEligibilityAction } from "@/app/actions/eligibility-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatLabel } from "@/lib/format";
import { useEligibilityStore, WIZARD_STEPS, type WizardStep } from "@/store/eligibility-store";

export function ReviewStep() {
  const requirements = useEligibilityStore((state) => state.requirements);
  const profile = useEligibilityStore((state) => state.profile);
  const employment = useEligibilityStore((state) => state.employment);
  const financials = useEligibilityStore((state) => state.financials);
  const credit = useEligibilityStore((state) => state.credit);
  const banking = useEligibilityStore((state) => state.banking);
  const docReadiness = useEligibilityStore((state) => state.docReadiness);
  const leadId = useEligibilityStore((state) => state.leadId);
  const setResultId = useEligibilityStore((state) => state.setResultId);
  const goToStep = useEligibilityStore((state) => state.goToStep);
  const prevStep = useEligibilityStore((state) => state.prevStep);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const sections: Array<{
    step: WizardStep;
    title: string;
    rows: Array<{ label: string; value: unknown }>;
  }> = [
    {
      step: "requirements",
      title: "Loan needs",
      rows: [
        { label: "Loan type", value: requirements.loanType },
        { label: "Amount", value: requirements.loanAmount ? `₹${formatLabel(requirements.loanAmount)}` : undefined },
        { label: "Preferred tenure (months)", value: requirements.tenurePreferenceMonths },
        { label: "Purpose", value: requirements.purpose },
      ],
    },
    {
      step: "profile",
      title: "About you",
      rows: [
        { label: "Date of birth", value: profile.dob },
        { label: "Gender", value: profile.gender },
        { label: "Marital status", value: profile.maritalStatus },
        { label: "City", value: profile.city },
        { label: "State", value: profile.state },
        { label: "Dependents", value: profile.dependents },
      ],
    },
    {
      step: "employment",
      title: "Employment",
      rows: [
        { label: "Employment type", value: employment.employmentType },
        { label: "Employer / business", value: employment.employerOrBusinessName },
        { label: "Industry", value: employment.industry },
        { label: "Years in role", value: employment.yearsInRole },
      ],
    },
    {
      step: "financials",
      title: "Income & expenses",
      rows: [
        { label: "Monthly income", value: financials.monthlyIncome ? `₹${formatLabel(financials.monthlyIncome)}` : undefined },
        { label: "Other monthly income", value: financials.otherMonthlyIncome ? `₹${formatLabel(financials.otherMonthlyIncome)}` : undefined },
        { label: "Monthly expenses", value: financials.monthlyExpenses ? `₹${formatLabel(financials.monthlyExpenses)}` : undefined },
        { label: "Existing EMIs", value: financials.existingEmis ? `₹${formatLabel(financials.existingEmis)}` : undefined },
      ],
    },
    {
      step: "credit",
      title: "Credit profile",
      rows: [
        { label: "Credit score known", value: credit.creditScoreKnown },
        { label: "Credit score", value: credit.creditScoreKnown ? credit.creditScore : undefined },
        { label: "Existing loans / cards", value: credit.existingLoansCount },
        { label: "Repayment history", value: credit.defaultsHistory },
      ],
    },
    {
      step: "banking",
      title: "Banking",
      rows: [
        { label: "Has bank account", value: banking.hasBankAccount },
        { label: "Average monthly balance", value: banking.avgMonthlyBalance ? `₹${formatLabel(banking.avgMonthlyBalance)}` : undefined },
        { label: "Salary account", value: banking.salaryAccount },
        { label: "Years with bank", value: banking.bankingRelationshipYears },
      ],
    },
    {
      step: "documents",
      title: "Documents",
      rows: [
        { label: "PAN", value: docReadiness.panAvailable },
        { label: "Aadhaar", value: docReadiness.aadhaarAvailable },
        { label: "Bank statements", value: docReadiness.bankStatementsAvailable },
        { label: "Income proof", value: docReadiness.incomeProofAvailable },
        { label: "Address proof", value: docReadiness.addressProofAvailable },
      ],
    },
  ];

  const onSubmit = async () => {
    if (!leadId) {
      setError("Something went wrong. Please restart the application.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await runEligibilityAction({
      leadId,
      requirements,
      profile,
      employment,
      financials,
      credit,
      banking,
    });

    setSubmitting(false);

    if (!result.success || !result.resultId) {
      setError(result.error ?? "Something went wrong. Please try again.");
      return;
    }

    setResultId(result.resultId);
    router.push(`/results/${result.resultId}`);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-5">
          <h2 className="text-h3 text-foreground">Review your details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Make sure everything looks right before we calculate your eligibility.
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((section) => (
            <div key={section.step}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                <button
                  type="button"
                  onClick={() => goToStep(section.step)}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Edit
                </button>
              </div>
              <dl className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {section.rows.map((row) => (
                  <div key={row.label} className="flex justify-between gap-2 text-sm">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="text-right font-medium text-foreground">
                      {formatLabel(row.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              {WIZARD_STEPS.indexOf(section.step) < WIZARD_STEPS.length - 2 ? (
                <Separator className="mt-4" />
              ) : null}
            </div>
          ))}
        </div>

        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}

        <div className="flex gap-3 pt-6">
          <Button type="button" variant="outline" onClick={prevStep}>
            Back
          </Button>
          <Button type="button" className="flex-1" disabled={submitting} onClick={onSubmit}>
            {submitting ? "Calculating..." : "See my results"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
