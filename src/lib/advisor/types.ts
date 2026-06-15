import type { ApprovalBand } from "@/lib/engine/types";
import type { LenderMatch } from "@/lib/engine/lender-matching";

export interface AdvisorMessage {
  role: "user" | "assistant";
  content: string;
}

/** Grounding context built from a borrower's latest eligibility result, if any. */
export interface AdvisorContext {
  fullName?: string;
  loanType?: string;
  loanAmount?: number;
  score?: number;
  approvalBand?: ApprovalBand;
  approvalPctLow?: number;
  approvalPctHigh?: number;
  dti?: number;
  suggestedAmount?: number;
  suggestedEmi?: number;
  suggestedTenureMonths?: number;
  indicativeInterestRate?: number;
  helps?: string[];
  improve?: string[];
  lenderMatches?: LenderMatch[];
}
