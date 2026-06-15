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
import { Switch } from "@/components/ui/switch";
import { bankingSchema, type BankingInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

export function BankingStep() {
  const banking = useEligibilityStore((state) => state.banking);
  const updateBanking = useEligibilityStore((state) => state.updateBanking);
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
    formState: { errors },
  } = useForm<z.input<typeof bankingSchema>, unknown, BankingInput>({
    resolver: zodResolver(bankingSchema),
    defaultValues: {
      hasBankAccount: banking.hasBankAccount ?? true,
      avgMonthlyBalance: banking.avgMonthlyBalance ?? 10000,
      salaryAccount: banking.salaryAccount ?? false,
      bankingRelationshipYears: banking.bankingRelationshipYears ?? 2,
    },
  });

  const hasBankAccount = watch("hasBankAccount");

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateBanking(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "banking",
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
          <h2 className="text-h3 text-foreground">Banking details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This helps lenders gauge how comfortably you can manage an EMI.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
            <Label htmlFor="hasBankAccount">I have an active bank account</Label>
            <Controller
              control={control}
              name="hasBankAccount"
              render={({ field }) => (
                <Switch
                  id="hasBankAccount"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>

          {hasBankAccount ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="avgMonthlyBalance">Average monthly balance (₹)</Label>
                <Input
                  id="avgMonthlyBalance"
                  type="number"
                  inputMode="numeric"
                  {...register("avgMonthlyBalance")}
                />
                {errors.avgMonthlyBalance ? (
                  <p className="text-sm text-destructive">{errors.avgMonthlyBalance.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bankingRelationshipYears">
                  Years with your primary bank
                </Label>
                <Input
                  id="bankingRelationshipYears"
                  type="number"
                  inputMode="numeric"
                  step="0.5"
                  {...register("bankingRelationshipYears")}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
                <Label htmlFor="salaryAccount">My salary is credited to this account</Label>
                <Controller
                  control={control}
                  name="salaryAccount"
                  render={({ field }) => (
                    <Switch
                      id="salaryAccount"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </>
          ) : null}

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
