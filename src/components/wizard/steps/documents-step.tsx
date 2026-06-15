"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveLeadProfileAction } from "@/app/actions/lead-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { docReadinessSchema, type DocReadinessInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const DOC_FIELDS: Array<{
  name: keyof DocReadinessInput;
  label: string;
  description: string;
}> = [
  {
    name: "panAvailable",
    label: "PAN card",
    description: "Required by every lender for identity and tax verification.",
  },
  {
    name: "aadhaarAvailable",
    label: "Aadhaar",
    description: "Used for KYC. We only record whether you have one - never the number.",
  },
  {
    name: "bankStatementsAvailable",
    label: "Last 6 months' bank statements",
    description: "Used to verify income and average balance.",
  },
  {
    name: "incomeProofAvailable",
    label: "Income proof (salary slips or ITR)",
    description: "Salary slips for salaried applicants, ITR for self-employed.",
  },
  {
    name: "addressProofAvailable",
    label: "Address proof",
    description: "e.g. utility bill, rental agreement or Aadhaar.",
  },
];

export function DocumentsStep() {
  const docReadiness = useEligibilityStore((state) => state.docReadiness);
  const updateDocReadiness = useEligibilityStore((state) => state.updateDocReadiness);
  const leadId = useEligibilityStore((state) => state.leadId);
  const leadProfileId = useEligibilityStore((state) => state.leadProfileId);
  const setLeadProfileId = useEligibilityStore((state) => state.setLeadProfileId);
  const nextStep = useEligibilityStore((state) => state.nextStep);
  const prevStep = useEligibilityStore((state) => state.prevStep);

  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit } = useForm<DocReadinessInput>({
    resolver: zodResolver(docReadinessSchema),
    defaultValues: {
      panAvailable: docReadiness.panAvailable ?? false,
      aadhaarAvailable: docReadiness.aadhaarAvailable ?? false,
      bankStatementsAvailable: docReadiness.bankStatementsAvailable ?? false,
      incomeProofAvailable: docReadiness.incomeProofAvailable ?? false,
      addressProofAvailable: docReadiness.addressProofAvailable ?? false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateDocReadiness(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "docReadiness",
        data: values,
      });
      if (result.success && result.leadProfileId) {
        setLeadProfileId(result.leadProfileId);
      }
    }

    setSubmitting(false);
    nextStep();
  });

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-5">
          <h2 className="text-h3 text-foreground">Document readiness</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Let us know what you have on hand. You don&apos;t need to upload anything yet.
          </p>
        </div>

        <form className="space-y-3" onSubmit={onSubmit}>
          {DOC_FIELDS.map((docField) => (
            <div
              key={docField.name}
              className="flex items-center justify-between gap-4 rounded-lg bg-secondary/50 p-4"
            >
              <div>
                <Label htmlFor={docField.name}>{docField.label}</Label>
                <p className="text-xs text-muted-foreground">{docField.description}</p>
              </div>
              <Controller
                control={control}
                name={docField.name}
                render={({ field }) => (
                  <Switch
                    id={docField.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={prevStep}>
              Back
            </Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting ? "Saving..." : "Continue"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
