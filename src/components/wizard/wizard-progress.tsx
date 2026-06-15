import { Progress } from "@/components/ui/progress";
import { WIZARD_STEPS, type WizardStep } from "@/store/eligibility-store";

const STEP_LABELS: Record<WizardStep, string> = {
  lead: "Your details",
  requirements: "Loan needs",
  profile: "About you",
  employment: "Employment",
  financials: "Income & expenses",
  credit: "Credit profile",
  banking: "Banking",
  documents: "Documents",
  review: "Review",
};

export function WizardProgress({ currentStep }: { currentStep: WizardStep }) {
  const index = WIZARD_STEPS.indexOf(currentStep);
  const percent = Math.round(((index + 1) / WIZARD_STEPS.length) * 100);

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">{STEP_LABELS[currentStep]}</span>
        <span className="text-muted-foreground">
          Step {index + 1} of {WIZARD_STEPS.length}
        </span>
      </div>
      <Progress value={percent} className="mt-2" />
    </div>
  );
}
