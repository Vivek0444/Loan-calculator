"use server";

import { runEligibilityEngine } from "@/lib/engine/eligibility";
import { matchLenders } from "@/lib/engine/lender-matching";
import type { EligibilityEngineInput, EligibilityResult } from "@/lib/engine/types";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/types";
import {
  bankingSchema,
  creditSchema,
  employmentSchema,
  financialsSchema,
  profileSchema,
  requirementsSchema,
} from "@/lib/validation/eligibility";

export interface RunEligibilityResult {
  success: boolean;
  error?: string;
  resultId?: string;
  result?: EligibilityResult;
}

/**
 * Re-validates the full wizard payload server-side, runs the deterministic
 * eligibility engine and persists the outcome to `eligibility_results`. The
 * `factors` jsonb column stores both the plain-language explanations and the
 * underlying sub-scores so the results page can render the full breakdown
 * without re-running the engine.
 */
export async function runEligibilityAction(input: {
  leadId: string;
  requirements: unknown;
  profile: unknown;
  employment: unknown;
  financials: unknown;
  credit: unknown;
  banking: unknown;
}): Promise<RunEligibilityResult> {
  const requirements = requirementsSchema.safeParse(input.requirements);
  const profile = profileSchema.safeParse(input.profile);
  const employment = employmentSchema.safeParse(input.employment);
  const financials = financialsSchema.safeParse(input.financials);
  const credit = creditSchema.safeParse(input.credit);
  const banking = bankingSchema.safeParse(input.banking);

  const firstError = [requirements, profile, employment, financials, credit, banking].find(
    (parsed) => !parsed.success,
  );
  if (firstError && !firstError.success) {
    return { success: false, error: firstError.error.issues[0]?.message ?? "Invalid input" };
  }
  if (
    !requirements.success ||
    !profile.success ||
    !employment.success ||
    !financials.success ||
    !credit.success ||
    !banking.success
  ) {
    return { success: false, error: "Invalid input" };
  }

  const engineInput: EligibilityEngineInput = {
    requirements: requirements.data,
    profile: profile.data,
    employment: employment.data,
    financials: financials.data,
    credit: credit.data,
    banking: banking.data,
  };

  const result = runEligibilityEngine(engineInput);

  const admin = createAdminClient();
  const { data: inserted, error } = await admin
    .from("eligibility_results")
    .insert({
      lead_id: input.leadId,
      score: result.score,
      approval_band: result.approvalBand,
      approval_pct_low: result.approvalPctLow,
      approval_pct_high: result.approvalPctHigh,
      dti: result.dti,
      financial_health_score: result.financialHealthScore,
      risk_score: result.riskScore,
      suggested_amount: result.suggestedAmount,
      suggested_emi: result.suggestedEmi,
      suggested_tenure_months: result.suggestedTenureMonths,
      factors: {
        helps: result.factors.helps,
        improve: result.factors.improve,
        subScores: result.subScores,
        indicativeInterestRate: result.indicativeInterestRate,
        netMonthlyIncome: result.netMonthlyIncome,
        requestedEmi: result.requestedEmi,
      } as unknown as Json,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return { success: false, error: "Could not calculate your eligibility. Please try again." };
  }

  await admin.from("audit_logs").insert({
    actor: "borrower",
    action: "eligibility.calculated",
    entity: "eligibility_results",
    entity_id: inserted.id,
    meta: { score: result.score, approval_band: result.approvalBand },
  });

  await syncLenderOffers({
    admin,
    leadId: input.leadId,
    loanType: requirements.data.loanType,
    loanAmount: requirements.data.loanAmount,
    creditScoreKnown: credit.data.creditScoreKnown,
    creditScore: credit.data.creditScore,
    monthlyIncome: financials.data.monthlyIncome + (financials.data.otherMonthlyIncome ?? 0),
    dti: result.dti,
  });

  return { success: true, resultId: inserted.id, result };
}

/**
 * Re-runs lender matching against the live `lender_products` catalogue and
 * replaces the lead's `lender_offers` snapshot. This snapshot is what makes a
 * lead "visible" to a lender in the lender portal (via
 * `private.lead_visible_to_current_lender`), so it must be kept in sync each
 * time the borrower's eligibility is (re-)calculated.
 */
async function syncLenderOffers(input: {
  admin: ReturnType<typeof createAdminClient>;
  leadId: string;
  loanType: string;
  loanAmount: number;
  creditScoreKnown: boolean;
  creditScore?: number;
  monthlyIncome: number;
  dti: number;
}): Promise<void> {
  const { admin, leadId, ...matchInput } = input;

  const { data: productRows } = await admin
    .from("lender_products")
    .select("*")
    .eq("product_type", matchInput.loanType)
    .eq("active", true);

  if (!productRows || productRows.length === 0) {
    await admin.from("lender_offers").delete().eq("lead_id", leadId);
    return;
  }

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

  const matches = matchLenders({ ...matchInput, products: productsWithLender });

  await admin.from("lender_offers").delete().eq("lead_id", leadId);

  if (matches.length === 0) {
    return;
  }

  await admin.from("lender_offers").insert(
    matches.map((match) => ({
      lead_id: leadId,
      lender_product_id: match.productId,
      approval_chance: match.approvalChance,
      interest_rate: (match.interestRateLow + match.interestRateHigh) / 2,
      processing_fee: Math.round((match.maxEligibleAmount * match.processingFeePct) / 100),
      expected_days: match.expectedDays,
      badges: match.badges as unknown as Json,
    })),
  );
}
