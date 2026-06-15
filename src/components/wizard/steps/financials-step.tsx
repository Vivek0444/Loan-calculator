"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { saveLeadProfileAction } from "@/app/actions/lead-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { financialsSchema, type FinancialsInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

export function FinancialsStep() {
  const financials = useEligibilityStore((state) => state.financials);
  const updateFinancials = useEligibilityStore((state) => state.updateFinancials);
  const leadId = useEligibilityStore((state) => state.leadId);
  const leadProfileId = useEligibilityStore((state) => state.leadProfileId);
  const setLeadProfileId = useEligibilityStore((state) => state.setLeadProfileId);
  const nextStep = useEligibilityStore((state) => state.nextStep);
  const prevStep = useEligibilityStore((state) => state.prevStep);

  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof financialsSchema>, unknown, FinancialsInput>({
    resolver: zodResolver(financialsSchema),
    defaultValues: {
      monthlyIncome: financials.monthlyIncome ?? 50000,
      otherMonthlyIncome: financials.otherMonthlyIncome ?? 0,
      monthlyExpenses: financials.monthlyExpenses ?? 20000,
      existingEmis: financials.existingEmis ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateFinancials(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "financials",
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
          <h2 className="text-h3 text-foreground">Income & expenses</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monthly figures, in rupees. Estimates are fine.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="monthlyIncome">Monthly take-home income</Label>
            <Input
              id="monthlyIncome"
              type="number"
              inputMode="numeric"
              {...register("monthlyIncome")}
            />
            {errors.monthlyIncome ? (
              <p className="text-sm text-destructive">{errors.monthlyIncome.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="otherMonthlyIncome">Other monthly income (optional)</Label>
            <Input
              id="otherMonthlyIncome"
              type="number"
              inputMode="numeric"
              {...register("otherMonthlyIncome")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="monthlyExpenses">Monthly household expenses</Label>
            <Input
              id="monthlyExpenses"
              type="number"
              inputMode="numeric"
              {...register("monthlyExpenses")}
            />
            {errors.monthlyExpenses ? (
              <p className="text-sm text-destructive">{errors.monthlyExpenses.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="existingEmis">Existing EMIs per month (optional)</Label>
            <Input
              id="existingEmis"
              type="number"
              inputMode="numeric"
              {...register("existingEmis")}
            />
            <p className="text-xs text-muted-foreground">
              Include EMIs for any current loans or credit cards.
            </p>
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
