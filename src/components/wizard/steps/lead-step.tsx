"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { requestOtpAction, verifyOtpAndCreateLeadAction } from "@/app/actions/lead-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEligibilityStore } from "@/store/eligibility-store";
import { leadCaptureSchema, otpVerifySchema, type LeadCaptureInput } from "@/lib/validation/eligibility";

export function LeadStep() {
  const setLead = useEligibilityStore((state) => state.setLead);
  const nextStep = useEligibilityStore((state) => state.nextStep);

  const [stage, setStage] = useState<"details" | "otp">("details");
  const [serverError, setServerError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [normalizedMobile, setNormalizedMobile] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<LeadCaptureInput>({
    resolver: zodResolver(leadCaptureSchema),
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      consentEligibility: false,
      consentMarketing: false,
    },
  });

  const onSubmitDetails = handleSubmit(async (values) => {
    setServerError(null);
    setSubmitting(true);
    const result = await requestOtpAction(values);
    setSubmitting(false);
    if (!result.success) {
      setServerError(result.error ?? "Something went wrong. Please try again.");
      return;
    }
    setNormalizedMobile(result.mobile ?? null);
    setDevOtp(result.devOtp ?? null);
    setStage("otp");
  });

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);

  const onVerifyOtp = async () => {
    setOtpError(null);
    const parsed = otpVerifySchema.safeParse({ otp });
    if (!parsed.success) {
      setOtpError(parsed.error.issues[0]?.message ?? "Enter the 6-digit code");
      return;
    }
    if (!normalizedMobile) {
      setOtpError("Something went wrong. Please go back and try again.");
      return;
    }

    setSubmitting(true);
    const values = getValues();
    const result = await verifyOtpAndCreateLeadAction({
      ...values,
      mobile: normalizedMobile,
      otp,
    });
    setSubmitting(false);

    if (!result.success) {
      setOtpError(result.error ?? "Incorrect code. Please try again.");
      return;
    }

    setLead({
      leadId: result.leadId!,
      fullName: result.fullName!,
      maskedMobile: result.maskedMobile!,
    });
    nextStep();
  };

  if (stage === "otp") {
    return (
      <Card>
        <CardContent className="space-y-5 pt-6">
          <div>
            <h2 className="text-h3 text-foreground">Verify your mobile number</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              We&apos;ve sent a 6-digit code to {normalizedMobile}.
            </p>
          </div>

          {devOtp ? (
            <p className="rounded-lg bg-secondary/60 p-3 text-xs text-muted-foreground">
              Development mode: your OTP is <span className="font-semibold">{devOtp}</span>{" "}
              (SMS delivery is mocked).
            </p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="otp">6-digit code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="text-center text-lg tracking-[0.5em]"
            />
            {otpError ? <p className="text-sm text-destructive">{otpError}</p> : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStage("details");
                setOtp("");
                setOtpError(null);
              }}
            >
              Back
            </Button>
            <Button type="button" className="flex-1" disabled={submitting} onClick={onVerifyOtp}>
              {submitting ? "Verifying..." : "Verify & continue"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-5">
          <h2 className="text-h3 text-foreground">Let&apos;s get started</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tell us a little about yourself. This takes about 3 minutes.
          </p>
        </div>

        <form className="space-y-4" onSubmit={onSubmitDetails}>
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" placeholder="As per your PAN card" {...register("fullName")} />
            {errors.fullName ? (
              <p className="text-sm text-destructive">{errors.fullName.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mobile">Mobile number</Label>
            <Input
              id="mobile"
              inputMode="tel"
              placeholder="98765 43210"
              {...register("mobile")}
            />
            {errors.mobile ? (
              <p className="text-sm text-destructive">{errors.mobile.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email (optional)</Label>
            <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email ? (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-3 rounded-lg bg-secondary/50 p-4">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="consentEligibility"
                onCheckedChange={(checked) =>
                  setValue("consentEligibility", checked === true, { shouldValidate: true })
                }
              />
              <Label htmlFor="consentEligibility" className="text-sm leading-snug font-normal">
                I agree to the{" "}
                <a href="/terms" target="_blank" className="underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="/privacy" target="_blank" className="underline">
                  Privacy Policy
                </a>
                , and consent to LoanPilot AI using my information to check my loan eligibility.
              </Label>
            </div>
            {errors.consentEligibility ? (
              <p className="text-sm text-destructive">{errors.consentEligibility.message}</p>
            ) : null}

            <div className="flex items-start gap-2.5">
              <Checkbox
                id="consentMarketing"
                onCheckedChange={(checked) =>
                  setValue("consentMarketing", checked === true)
                }
              />
              <Label htmlFor="consentMarketing" className="text-sm leading-snug font-normal">
                Send me updates about my application and relevant loan offers (optional).
              </Label>
            </div>
          </div>

          {serverError ? <p className="text-sm text-destructive">{serverError}</p> : null}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Sending code..." : "Send verification code"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
