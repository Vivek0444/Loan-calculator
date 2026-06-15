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
import { employmentSchema, type EmploymentInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const EMPLOYMENT_TYPE_LABELS: Record<EmploymentInput["employmentType"], string> = {
  salaried: "Salaried",
  self_employed_business: "Self-employed (business owner)",
  self_employed_professional: "Self-employed (professional)",
  student: "Student",
  unemployed: "Not currently employed",
};

export function EmploymentStep() {
  const employment = useEligibilityStore((state) => state.employment);
  const updateEmployment = useEligibilityStore((state) => state.updateEmployment);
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
  } = useForm<z.input<typeof employmentSchema>, unknown, EmploymentInput>({
    resolver: zodResolver(employmentSchema),
    defaultValues: {
      employmentType: employment.employmentType ?? "salaried",
      employerOrBusinessName: employment.employerOrBusinessName ?? "",
      industry: employment.industry ?? "",
      yearsInRole: employment.yearsInRole ?? 1,
    },
  });

  const employmentType = watch("employmentType");
  const isSelfEmployed =
    employmentType === "self_employed_business" || employmentType === "self_employed_professional";

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateEmployment(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "employment",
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
          <h2 className="text-h3 text-foreground">Your employment</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We use this to estimate income stability.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="employmentType">Employment type</Label>
            <Controller
              control={control}
              name="employmentType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="employmentType" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {employmentType !== "unemployed" && employmentType !== "student" ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="employerOrBusinessName">
                  {isSelfEmployed ? "Business name" : "Employer name"} (optional)
                </Label>
                <Input
                  id="employerOrBusinessName"
                  placeholder={isSelfEmployed ? "e.g. Sharma Traders" : "e.g. Acme Pvt Ltd"}
                  {...register("employerOrBusinessName")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="industry">Industry (optional)</Label>
                <Input id="industry" placeholder="e.g. IT services" {...register("industry")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="yearsInRole">
                  {isSelfEmployed ? "Years in business" : "Years with current employer"}
                </Label>
                <Input
                  id="yearsInRole"
                  type="number"
                  inputMode="numeric"
                  step="0.5"
                  {...register("yearsInRole")}
                />
                {errors.yearsInRole ? (
                  <p className="text-sm text-destructive">{errors.yearsInRole.message}</p>
                ) : null}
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
