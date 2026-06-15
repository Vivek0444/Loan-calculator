"use client";

import { useEffect, useRef } from "react";
import { WizardProgress } from "@/components/wizard/wizard-progress";
import { BankingStep } from "@/components/wizard/steps/banking-step";
import { CreditStep } from "@/components/wizard/steps/credit-step";
import { DocumentsStep } from "@/components/wizard/steps/documents-step";
import { EmploymentStep } from "@/components/wizard/steps/employment-step";
import { FinancialsStep } from "@/components/wizard/steps/financials-step";
import { LeadStep } from "@/components/wizard/steps/lead-step";
import { ProfileStep } from "@/components/wizard/steps/profile-step";
import { RequirementsStep } from "@/components/wizard/steps/requirements-step";
import { ReviewStep } from "@/components/wizard/steps/review-step";
import { LOAN_TYPES, type RequirementsInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const LOAN_TYPE_SET = new Set<string>(LOAN_TYPES);

export function ApplyWizard({ initialLoanType }: { initialLoanType?: string }) {
  const currentStep = useEligibilityStore((state) => state.currentStep);
  const requirements = useEligibilityStore((state) => state.requirements);
  const updateRequirements = useEligibilityStore((state) => state.updateRequirements);
  const appliedInitialLoanType = useRef(false);

  useEffect(() => {
    if (appliedInitialLoanType.current) return;
    appliedInitialLoanType.current = true;

    if (
      initialLoanType &&
      LOAN_TYPE_SET.has(initialLoanType) &&
      !requirements.loanType
    ) {
      updateRequirements({ loanType: initialLoanType as RequirementsInput["loanType"] });
    }
  }, [initialLoanType, requirements.loanType, updateRequirements]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <WizardProgress currentStep={currentStep} />

      {currentStep === "lead" ? <LeadStep /> : null}
      {currentStep === "requirements" ? <RequirementsStep /> : null}
      {currentStep === "profile" ? <ProfileStep /> : null}
      {currentStep === "employment" ? <EmploymentStep /> : null}
      {currentStep === "financials" ? <FinancialsStep /> : null}
      {currentStep === "credit" ? <CreditStep /> : null}
      {currentStep === "banking" ? <BankingStep /> : null}
      {currentStep === "documents" ? <DocumentsStep /> : null}
      {currentStep === "review" ? <ReviewStep /> : null}
    </div>
  );
}
