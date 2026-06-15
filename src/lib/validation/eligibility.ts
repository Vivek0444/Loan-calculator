import { z } from "zod";

/**
 * Zod schemas for each step of the eligibility wizard. The shapes mirror the
 * jsonb columns on `lead_profiles` (profile, employment, financials, credit,
 * banking, requirements, doc_readiness) so a step's validated data can be
 * written straight to the matching column.
 */

export const LOAN_TYPES = [
  "personal",
  "home",
  "business",
  "msme",
  "education",
  "car",
  "gold",
  "loan_against_property",
  "working_capital",
  "credit_card",
] as const;

export const leadCaptureSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  mobile: z
    .string()
    .trim()
    .min(10, "Enter a valid 10-digit mobile number")
    .max(15),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  consentEligibility: z
    .boolean()
    .refine((value) => value === true, "You must agree to continue"),
  consentMarketing: z.boolean().optional(),
});

export type LeadCaptureInput = z.infer<typeof leadCaptureSchema>;

export const otpVerifySchema = z.object({
  otp: z.string().trim().length(6, "Enter the 6-digit code"),
});

export const requirementsSchema = z.object({
  loanType: z.enum(LOAN_TYPES),
  loanAmount: z.coerce.number().min(10000, "Enter an amount of at least ₹10,000"),
  purpose: z.string().trim().max(200).optional().or(z.literal("")),
  tenurePreferenceMonths: z.coerce.number().int().min(0).optional(),
});

export type RequirementsInput = z.infer<typeof requirementsSchema>;

export const profileSchema = z.object({
  dob: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date"),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]),
  maritalStatus: z.enum(["single", "married", "other"]),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Enter your state").max(80),
  dependents: z.coerce.number().int().min(0).max(10),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const EMPLOYMENT_TYPES = [
  "salaried",
  "self_employed_business",
  "self_employed_professional",
  "student",
  "unemployed",
] as const;

export const employmentSchema = z.object({
  employmentType: z.enum(EMPLOYMENT_TYPES),
  employerOrBusinessName: z.string().trim().max(120).optional().or(z.literal("")),
  industry: z.string().trim().max(80).optional().or(z.literal("")),
  yearsInRole: z.coerce.number().min(0).max(60),
});

export type EmploymentInput = z.infer<typeof employmentSchema>;

export const financialsSchema = z.object({
  monthlyIncome: z.coerce.number().min(0, "Enter your monthly income"),
  otherMonthlyIncome: z.coerce.number().min(0).optional(),
  monthlyExpenses: z.coerce.number().min(0, "Enter your monthly expenses"),
  existingEmis: z.coerce.number().min(0).optional(),
});

export type FinancialsInput = z.infer<typeof financialsSchema>;

export const DEFAULTS_HISTORY_OPTIONS = ["none", "oneResolved", "activeOrMultiple"] as const;

export const creditSchema = z.object({
  creditScoreKnown: z.boolean(),
  creditScore: z.coerce.number().min(300).max(900).optional(),
  existingLoansCount: z.coerce.number().int().min(0).max(20).optional(),
  defaultsHistory: z.enum(DEFAULTS_HISTORY_OPTIONS),
});

export type CreditInput = z.infer<typeof creditSchema>;

export const bankingSchema = z.object({
  hasBankAccount: z.boolean(),
  avgMonthlyBalance: z.coerce.number().min(0).optional(),
  salaryAccount: z.boolean().optional(),
  bankingRelationshipYears: z.coerce.number().min(0).max(60).optional(),
});

export type BankingInput = z.infer<typeof bankingSchema>;

export const docReadinessSchema = z.object({
  panAvailable: z.boolean(),
  aadhaarAvailable: z.boolean(),
  bankStatementsAvailable: z.boolean(),
  incomeProofAvailable: z.boolean(),
  addressProofAvailable: z.boolean(),
});

export type DocReadinessInput = z.infer<typeof docReadinessSchema>;

export const eligibilityWizardSchema = z.object({
  requirements: requirementsSchema,
  profile: profileSchema,
  employment: employmentSchema,
  financials: financialsSchema,
  credit: creditSchema,
  banking: bankingSchema,
  docReadiness: docReadinessSchema,
});

export type EligibilityWizardInput = z.infer<typeof eligibilityWizardSchema>;
