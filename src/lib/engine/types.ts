import type {
  BankingInput,
  CreditInput,
  EmploymentInput,
  FinancialsInput,
  ProfileInput,
  RequirementsInput,
} from "@/lib/validation/eligibility";

/** Flattened input to the eligibility engine, assembled from the wizard's
 * `lead_profiles` jsonb sections. */
export interface EligibilityEngineInput {
  requirements: RequirementsInput;
  profile: ProfileInput;
  employment: EmploymentInput;
  financials: FinancialsInput;
  credit: CreditInput;
  banking: BankingInput;
}

export type ApprovalBand = "High" | "Medium" | "Low";

export interface EligibilityFactor {
  key: string;
  label: string;
  score: number;
  weight: number;
}

export interface EligibilityResult {
  score: number;
  approvalBand: ApprovalBand;
  approvalPctLow: number;
  approvalPctHigh: number;
  dti: number;
  financialHealthScore: number;
  riskScore: number;
  suggestedAmount: number;
  suggestedEmi: number;
  suggestedTenureMonths: number;
  indicativeInterestRate: number;
  netMonthlyIncome: number;
  requestedEmi: number;
  factors: {
    helps: string[];
    improve: string[];
  };
  subScores: EligibilityFactor[];
}
