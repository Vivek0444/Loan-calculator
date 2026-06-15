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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { requirementsSchema, type RequirementsInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const LOAN_TYPE_LABELS: Record<RequirementsInput["loanType"], string> = {
  personal: "Personal loan",
  home: "Home loan",
  business: "Business loan",
  msme: "MSME loan",
  education: "Education loan",
  car: "Car loan",
  gold: "Gold loan",
  loan_against_property: "Loan against property",
  working_capital: "Working capital loan",
  credit_card: "Credit card",
};

export function RequirementsStep() {
  const requirements = useEligibilityStore((state) => state.requirements);
  const updateRequirements = useEligibilityStore((state) => state.updateRequirements);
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
    formState: { errors },
  } = useForm<z.input<typeof requirementsSchema>, unknown, RequirementsInput>({
    resolver: zodResolver(requirementsSchema),
    defaultValues: {
      loanType: requirements.loanType ?? "personal",
      loanAmount: requirements.loanAmount ?? 500000,
      purpose: requirements.purpose ?? "",
      tenurePreferenceMonths: requirements.tenurePreferenceMonths,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateRequirements(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        loanType: values.loanType,
        section: "requirements",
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
          <h2 className="text-h3 text-foreground">What are you looking for?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This helps us match you with the right lenders.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="loanType">Loan type</Label>
            <Controller
              control={control}
              name="loanType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="loanType" className="w-full">
                    <SelectValue placeholder="Select a loan type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(LOAN_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="loanAmount">Loan amount needed (₹)</Label>
            <Input
              id="loanAmount"
              type="number"
              inputMode="numeric"
              {...register("loanAmount")}
            />
            {errors.loanAmount ? (
              <p className="text-sm text-destructive">{errors.loanAmount.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tenurePreferenceMonths">Preferred tenure in months (optional)</Label>
            <Input
              id="tenurePreferenceMonths"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 36"
              {...register("tenurePreferenceMonths")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="purpose">What will you use this loan for? (optional)</Label>
            <Textarea
              id="purpose"
              rows={3}
              placeholder="e.g. Wedding expenses, business expansion..."
              {...register("purpose")}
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
