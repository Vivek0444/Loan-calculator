import "server-only";

import { SITE } from "@/config/site";
import { formatCurrency, formatLabel } from "@/lib/format";
import type { EligibilityResultData } from "@/lib/results/get-eligibility-result";
import type { LeadStatus } from "@/lib/supabase/types";

export function buildEligibilitySummaryMessage(result: EligibilityResultData): string {
  const lines = [
    `${SITE.name} - Loan Health Summary`,
    `Hi ${result.fullName}, here's your latest eligibility snapshot:`,
    `- Eligibility score: ${result.score}/100 (${result.approvalBand} approval chance)`,
    `- Suggested ${formatLabel(result.loanType)} loan: ${formatCurrency(result.suggestedAmount)}`,
    `- Estimated EMI: ${formatCurrency(result.suggestedEmi)}/month for ${result.suggestedTenureMonths} months`,
    `- Indicative rate: ${result.indicativeInterestRate}% p.a.`,
  ];

  if (result.lenderMatches.length > 0) {
    const lenderNames = result.lenderMatches.slice(0, 3).map((match) => match.lenderName);
    lines.push(`- Matched lenders: ${lenderNames.join(", ")}`);
  }

  lines.push(
    "This is an indicative estimate based on the information you provided, not a loan approval.",
  );

  return lines.join("\n");
}

export function buildStatusChangeMessage(fullName: string, status: LeadStatus): string {
  return [
    `${SITE.name} - Application Update`,
    `Hi ${fullName}, your loan application status has been updated to "${formatLabel(status)}".`,
    "Our team will reach out if any further information is needed.",
  ].join("\n");
}
