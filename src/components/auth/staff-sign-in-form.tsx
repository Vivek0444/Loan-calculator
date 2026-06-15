"use client";

import { useState } from "react";
import { staffSignInAction } from "@/app/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AppRole } from "@/lib/supabase/types";

const ROLE_OPTIONS: Array<{ value: AppRole; label: string; description: string }> = [
  { value: "admin", label: "Admin", description: "Full access to the CRM and analytics" },
  { value: "agent", label: "Agent", description: "Manage leads, activities and reminders" },
  { value: "lender", label: "Lender", description: "View leads matched to your products" },
];

export function StaffSignInForm({ lenders }: { lenders: Array<{ id: string; name: string }> }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<AppRole>("admin");
  const [lenderId, setLenderId] = useState<string>(lenders[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await staffSignInAction({
      name,
      role,
      lenderId: role === "lender" ? lenderId : undefined,
    });

    setSubmitting(false);
    if (result && !result.success) {
      setError(result.error ?? "Could not sign you in. Please try again.");
    }
  };

  return (
    <Card>
      <CardContent className="space-y-5 pt-6">
        <div>
          <h1 className="text-h3 text-foreground">Staff sign-in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Demo authentication for the CRM and lender portal. Pick a name and role to continue -
            this stands in for Clerk until real keys are configured.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="staff-name">Your name</Label>
            <Input
              id="staff-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Riya Kapoor"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Role</Label>
            <RadioGroup value={role} onValueChange={(value) => setRole(value as AppRole)}>
              {ROLE_OPTIONS.map((option) => (
                <div
                  key={option.value}
                  className="flex items-start gap-3 rounded-lg border border-border p-3"
                >
                  <RadioGroupItem id={`role-${option.value}`} value={option.value} className="mt-0.5" />
                  <Label htmlFor={`role-${option.value}`} className="flex-1 cursor-pointer font-normal">
                    <span className="block font-medium text-foreground">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.description}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {role === "lender" ? (
            <div className="space-y-1.5">
              <Label htmlFor="staff-lender">Lender</Label>
              <Select value={lenderId} onValueChange={(value) => setLenderId(value ?? "")}>
                <SelectTrigger id="staff-lender" className="w-full">
                  <SelectValue placeholder="Select a lender" />
                </SelectTrigger>
                <SelectContent>
                  {lenders.map((lender) => (
                    <SelectItem key={lender.id} value={lender.id}>
                      {lender.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Continue"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
