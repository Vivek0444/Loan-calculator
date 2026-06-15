import "server-only";

import type { EligibilityFactor } from "@/lib/engine/types";
import { matchLenders, type LenderMatch } from "@/lib/engine/lender-matching";
import { createAdminClient } from "@/lib/supabase/admin";
import { creditSchema, financialsSchema, requirementsSchema } from "@/lib/validation/eligibility";

export interface EligibilityResultData {
  id: string;
  leadId: string;
  fullName: string;
  score: number;
  approvalBand: "High" | "Medium" | "Low";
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
  helps: string[];
  improve: string[];
  subScores: EligibilityFactor[];
  loanType: string;
  loanAmount: number;
  lenderMatches: LenderMatch[];
}

interface StoredFactors {
  helps?: string[];
  improve?: string[];
  subScores?: EligibilityFactor[];
  indicativeInterestRate?: number;
  netMonthlyIncome?: number;
  requestedEmi?: number;
}

function parseStoredFactors(value: unknown): StoredFactors {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as StoredFactors;
  }
  return {};
}

/**
 * Loads everything the results page needs for a single eligibility run:
 * the score/band/factors from `eligibility_results`, the borrower's name and
 * loan request from `leads` / `lead_profiles`, and a fresh lender match list
 * computed against the current `lender_products` catalogue (offers are
 * matched live rather than frozen at calculation time).
 */
export async function getEligibilityResult(resultId: string): Promise<EligibilityResultData | null> {
  const admin = createAdminClient();

  const { data: resultRow } = await admin
    .from("eligibility_results")
    .select("*")
    .eq("id", resultId)
    .maybeSingle();

  if (!resultRow) {
    return null;
  }

  const [{ data: leadRow }, { data: profileRow }] = await Promise.all([
    admin.from("leads").select("full_name").eq("id", resultRow.lead_id).maybeSingle(),
    admin
      .from("lead_profiles")
      .select("loan_type, requirements, financials, credit")
      .eq("lead_id", resultRow.lead_id)
      .maybeSingle(),
  ]);

  const factors = parseStoredFactors(resultRow.factors);

  const requirements = profileRow ? requirementsSchema.safeParse(profileRow.requirements) : null;
  const financials = profileRow ? financialsSchema.safeParse(profileRow.financials) : null;
  const credit = profileRow ? creditSchema.safeParse(profileRow.credit) : null;

  const loanType = profileRow?.loan_type ?? requirements?.data?.loanType ?? "personal";
  const loanAmount = requirements?.data?.loanAmount ?? resultRow.suggested_amount;

  let lenderMatches: LenderMatch[] = [];

  if (financials?.success && credit?.success) {
    const { data: productRows } = await admin
      .from("lender_products")
      .select("*")
      .eq("product_type", loanType)
      .eq("active", true);

    if (productRows && productRows.length > 0) {
      const lenderIds = Array.from(new Set(productRows.map((product) => product.lender_id)));
      const { data: lenderRows } = await admin
        .from("lenders")
        .select("id, name, type, logo_url")
        .in("id", lenderIds);

      const lendersById = new Map((lenderRows ?? []).map((lender) => [lender.id, lender]));

      const productsWithLender = productRows.flatMap((product) => {
        const lender = lendersById.get(product.lender_id);
        return lender ? [{ ...product, lender }] : [];
      });

      lenderMatches = matchLenders({
        loanType,
        loanAmount,
        creditScoreKnown: credit.data.creditScoreKnown,
        creditScore: credit.data.creditScore,
        monthlyIncome: financials.data.monthlyIncome + (financials.data.otherMonthlyIncome ?? 0),
        dti: resultRow.dti,
        products: productsWithLender,
      });
    }
  }

  return {
    id: resultRow.id,
    leadId: resultRow.lead_id,
    fullName: leadRow?.full_name ?? "there",
    score: resultRow.score,
    approvalBand: resultRow.approval_band as "High" | "Medium" | "Low",
    approvalPctLow: resultRow.approval_pct_low,
    approvalPctHigh: resultRow.approval_pct_high,
    dti: resultRow.dti,
    financialHealthScore: resultRow.financial_health_score,
    riskScore: resultRow.risk_score,
    suggestedAmount: resultRow.suggested_amount,
    suggestedEmi: resultRow.suggested_emi,
    suggestedTenureMonths: resultRow.suggested_tenure_months,
    indicativeInterestRate: factors.indicativeInterestRate ?? 0,
    netMonthlyIncome: factors.netMonthlyIncome ?? 0,
    requestedEmi: factors.requestedEmi ?? 0,
    helps: factors.helps ?? [],
    improve: factors.improve ?? [],
    subScores: factors.subScores ?? [],
    loanType,
    loanAmount,
    lenderMatches,
  };
}
