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
import { profileSchema, type ProfileInput } from "@/lib/validation/eligibility";
import { useEligibilityStore } from "@/store/eligibility-store";

const GENDER_LABELS: Record<ProfileInput["gender"], string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

const MARITAL_STATUS_LABELS: Record<ProfileInput["maritalStatus"], string> = {
  single: "Single",
  married: "Married",
  other: "Other",
};

export function ProfileStep() {
  const profile = useEligibilityStore((state) => state.profile);
  const updateProfile = useEligibilityStore((state) => state.updateProfile);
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
  } = useForm<z.input<typeof profileSchema>, unknown, ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      dob: profile.dob ?? "",
      gender: profile.gender ?? "prefer_not_to_say",
      maritalStatus: profile.maritalStatus ?? "single",
      city: profile.city ?? "",
      state: profile.state ?? "",
      dependents: profile.dependents ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    updateProfile(values);

    if (leadId) {
      const result = await saveLeadProfileAction({
        leadId,
        leadProfileId,
        section: "profile",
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
          <h2 className="text-h3 text-foreground">A bit about you</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Lenders use this to confirm your identity and assess eligibility.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dob">Date of birth</Label>
              <Input id="dob" type="date" {...register("dob")} />
              {errors.dob ? (
                <p className="text-sm text-destructive">{errors.dob.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dependents">Number of dependents</Label>
              <Input id="dependents" type="number" inputMode="numeric" {...register("dependents")} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="gender">Gender</Label>
              <Controller
                control={control}
                name="gender"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="gender" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(GENDER_LABELS).map(([value, label]) => (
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
              <Label htmlFor="maritalStatus">Marital status</Label>
              <Controller
                control={control}
                name="maritalStatus"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="maritalStatus" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(MARITAL_STATUS_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" placeholder="e.g. Pune" {...register("city")} />
              {errors.city ? (
                <p className="text-sm text-destructive">{errors.city.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" placeholder="e.g. Maharashtra" {...register("state")} />
              {errors.state ? (
                <p className="text-sm text-destructive">{errors.state.message}</p>
              ) : null}
            </div>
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
