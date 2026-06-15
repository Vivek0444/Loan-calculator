"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { saveLeadProfileAction } from "@/app/actions/lead-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { creditSchema, type CreditInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const DEFAULTS_HISTORY_LABELS: Record<CreditInput["defaultsHistory"], string> = {
  none: "No missed payments or defaults",
  oneResolved: "One past default, since resolved",
  activeOrMultiple: "An active default or multiple defaults",
};

export function CreditStep() {
  const credit = useEligibilityStore((state) => state.credit);
  const updateCredit = useEligibilityStore((state) => state.updateCredit);
  const leadId = useEligibilityStore((state) => state.leadId);
  const leadProfileId = useEligibilityStore((state) => state.leadProfileId);
  const setLeadProfileId = useEligibilityStore((state) => state.setLeadProfileId);
  const nextStep = useEligibilityStore((state) => state.nextStep);
  const prevStep = useEligibilityStore((state) => state.prevStep);

  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof creditSchema>, unknown, CreditInput>({
    resolver: zodResolver(creditSchema),
    defaultValues: {
      creditScoreKnown: credit.creditScoreKnown ?? false,
      creditScore: credit.creditScore ?? 700,
      existingLoansCount: credit.existingLoansCount ?? 0,
      defaultsHistory: credit.defaultsHistory ?? "none",
    },
  });

  const creditScoreKnown = watch("creditScoreKnown");

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const payload: CreditInput = {
      ...values,
      creditScore: values.creditScoreKnown ? values.creditScore : undefined,
    };
    updateCredit(payload);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "credit",
        data: payload,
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
          <h2 className="text-h3 text-foreground">Your credit profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We never pull your credit report - this is self-reported and used only to estimate
            your eligibility.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
            <div>
              <Label htmlFor="creditScoreKnown">I know my credit score</Label>
              <p className="text-xs text-muted-foreground">
                e.g. from CIBIL, Experian or your bank&apos;s app
              </p>
            </div>
            <Controller
              control={control}
              name="creditScoreKnown"
              render={({ field }) => (
                <Switch
                  id="creditScoreKnown"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>

          {creditScoreKnown ? (
            <div className="space-y-1.5">
              <Label htmlFor="creditScore">Credit score (300-900)</Label>
              <Input
                id="creditScore"
                type="number"
                inputMode="numeric"
                min={300}
                max={900}
                {...register("creditScore")}
              />
              {errors.creditScore ? (
                <p className="text-sm text-destructive">{errors.creditScore.message}</p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="existingLoansCount">Number of existing loans / credit cards</Label>
            <Input
              id="existingLoansCount"
              type="number"
              inputMode="numeric"
              min={0}
              {...register("existingLoansCount")}
            />
          </div>

          <div className="space-y-2">
            <Label>Repayment history</Label>
            <Controller
              control={control}
              name="defaultsHistory"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(value) => setValue("defaultsHistory", value as CreditInput["defaultsHistory"])}
                >
                  {Object.entries(DEFAULTS_HISTORY_LABELS).map(([value, label]) => (
                    <label
                      key={value}
                      htmlFor={`defaultsHistory-${value}`}
                      className="flex items-center gap-2.5 rounded-lg border border-border p-3 text-sm has-data-checked:border-primary"
                    >
                      <RadioGroupItem id={`defaultsHistory-${value}`} value={value} />
                      {label}
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
          </div>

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
