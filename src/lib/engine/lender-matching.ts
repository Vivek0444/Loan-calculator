import type { ApprovalBand } from "@/lib/engine/types";
import type { Database, Json, LenderType } from "@/lib/supabase/types";

type LenderProductRow = Database["public"]["Tables"]["lender_products"]["Row"];
type LenderRow = Database["public"]["Tables"]["lenders"]["Row"];

export interface LenderProductWithLender extends LenderProductRow {
  lender: Pick<LenderRow, "id" | "name" | "type" | "logo_url">;
}

export interface LenderMatch {
  lenderId: string;
  lenderName: string;
  lenderType: LenderType;
  logoUrl: string | null;
  productId: string;
  productType: string;
  interestRateLow: number;
  interestRateHigh: number;
  processingFeePct: number;
  approvalChance: ApprovalBand;
  expectedDays: number;
  requiredDocs: string[];
  maxEligibleAmount: number;
  badges: string[];
}

export interface MatchLendersInput {
  loanType: string;
  loanAmount: number;
  creditScoreKnown: boolean;
  creditScore?: number;
  monthlyIncome: number;
  dti: number;
  products: LenderProductWithLender[];
}

function parseRequiredDocs(value: Json): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function approvalChanceFor(product: LenderProductRow, input: MatchLendersInput): ApprovalBand {
  const creditOk =
    product.min_credit_score === null ||
    !input.creditScoreKnown ||
    (input.creditScore ?? 0) >= product.min_credit_score;

  const incomeOk = product.min_income === null || input.monthlyIncome >= product.min_income;

  const foirOk = product.max_foir === null || input.dti <= product.max_foir;

  const failedCount = [creditOk, incomeOk, foirOk].filter((ok) => !ok).length;

  if (failedCount === 0) return "High";
  if (failedCount === 1) return "Medium";
  return "Low";
}

const APPROVAL_RANK: Record<ApprovalBand, number> = { High: 0, Medium: 1, Low: 2 };

/**
 * Matches a borrower's profile against every active lender product for their
 * loan type. Every active product whose amount range covers (or is close to)
 * the requested amount is returned - we never hide offers, only rank them, so
 * the borrower can see the full picture per Section 6 of the spec.
 */
export function matchLenders(input: MatchLendersInput): LenderMatch[] {
  const candidates = input.products.filter((product) => {
    if (product.product_type !== input.loanType || !product.active) return false;
    // Allow some headroom below the lender's stated minimum so a borrower
    // asking for slightly less than a product's floor still sees it.
    return input.loanAmount <= product.max_amount && input.loanAmount >= product.min_amount * 0.5;
  });

  if (candidates.length === 0) {
    return [];
  }

  const lowestRateProductId = candidates.reduce((best, product) =>
    product.min_interest < best.min_interest ? product : best,
  ).id;

  const fastestApprovalProductId = candidates.reduce((best, product) =>
    (product.typical_approval_days ?? Infinity) < (best.typical_approval_days ?? Infinity)
      ? product
      : best,
  ).id;

  const matches: LenderMatch[] = candidates.map((product) => {
    const approvalChance = approvalChanceFor(product, input);
    const badges: string[] = [];

    if (approvalChance === "High") badges.push("Matches your profile");
    if (product.id === lowestRateProductId) badges.push("Lowest rate");
    if (product.id === fastestApprovalProductId) badges.push("Fastest approval");

    return {
      lenderId: product.lender.id,
      lenderName: product.lender.name,
      lenderType: product.lender.type,
      logoUrl: product.lender.logo_url,
      productId: product.id,
      productType: product.product_type,
      interestRateLow: product.min_interest,
      interestRateHigh: product.max_interest,
      processingFeePct: product.processing_fee_pct,
      approvalChance,
      expectedDays: product.typical_approval_days ?? 7,
      requiredDocs: parseRequiredDocs(product.required_docs),
      maxEligibleAmount: Math.min(product.max_amount, Math.max(input.loanAmount, product.min_amount)),
      badges,
    };
  });

  return matches.sort((a, b) => {
    const rankDiff = APPROVAL_RANK[a.approvalChance] - APPROVAL_RANK[b.approvalChance];
    if (rankDiff !== 0) return rankDiff;
    return a.interestRateLow - b.interestRateLow;
  });
}
