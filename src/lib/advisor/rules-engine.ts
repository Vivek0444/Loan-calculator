import { formatCurrency } from "@/lib/format";
import type { AdvisorContext } from "@/lib/advisor/types";

const GREETING_PATTERN = /^\s*(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i;
const SCORE_PATTERN = /\b(my )?(score|eligib(le|ility)?|approval (chance|odds|band)|qualify)\b/i;
const IMPROVE_PATTERN = /\b(improve|increase|boost|raise|better|fix|grow)\b.*\b(score|credit|chances?|eligib)\b|how (can|do) i improve/i;
const DOCUMENT_PATTERN = /\b(document|documents|papers|kyc|proof)\b/i;
const LENDER_PATTERN = /\b(lenders?|banks?|nbfcs?|offers?|compare)\b/i;
const EMI_PATTERN = /\b(emi|installment|instalment|tenure|how much (can|should) i (borrow|get)|loan amount)\b/i;
const RATE_PATTERN = /\b(interest|rate|roi)\b/i;
const DTI_PATTERN = /\b(dti|foir|debt.to.income|debt ratio|fixed obligation)\b/i;
const APPLY_PATTERN = /\b(apply|next step|how do i proceed|what (should|do) i do now|get started)\b/i;

function hasResult(context: AdvisorContext): boolean {
  return typeof context.score === "number";
}

const NO_RESULT_NUDGE =
  "You haven't run an eligibility check yet - head to \"Check Eligibility\" and answer a few quick questions. " +
  "Once that's done I can give you numbers specific to your profile.";

function greetingReply(context: AdvisorContext): string {
  const name = context.fullName ? `, ${context.fullName.split(" ")[0]}` : "";
  if (hasResult(context)) {
    return (
      `Hi${name}! I can see your latest eligibility check scored ${context.score}/100 ` +
      `(${context.approvalBand} approval chance). Ask me about your score, how to improve it, ` +
      "documents you'll need, or which lenders match your profile."
    );
  }
  return (
    `Hi${name}! I'm the LoanPilot AI advisor. I can explain how eligibility scoring works, what documents ` +
    "you'll need, and how to improve your approval chances. Run the free eligibility check first and I can " +
    "give you guidance specific to your profile."
  );
}

function scoreReply(context: AdvisorContext): string {
  if (!hasResult(context)) {
    return (
      "Your eligibility score is a 0-100 estimate built from your credit score, income stability, " +
      "debt-to-income ratio, banking balance, age, loan-to-income ratio and repayment history. " +
      `${NO_RESULT_NUDGE}`
    );
  }
  return (
    `Your latest score is ${context.score}/100, which puts you in the "${context.approvalBand}" approval band ` +
    `(roughly ${context.approvalPctLow}-${context.approvalPctHigh}% estimated approval chance). ` +
    "This is a rules-based estimate, not a guarantee - the lender makes the final call after verifying your documents."
  );
}

function improveReply(context: AdvisorContext): string {
  if (!hasResult(context) || !context.improve || context.improve.length === 0) {
    return (
      "A few things generally help: pay down existing EMIs and credit card balances to lower your debt-to-income ratio, " +
      "avoid missing payments, keep a healthy average bank balance, and stick with a stable job or business for longer. " +
      `${hasResult(context) ? "Your profile doesn't show any major red flags right now." : NO_RESULT_NUDGE}`
    );
  }
  const tips = context.improve.map((tip) => `- ${tip}`).join("\n");
  return `Based on your latest check, here's what could improve your eligibility:\n${tips}`;
}

function documentsReply(context: AdvisorContext): string {
  const generic =
    "Most lenders ask for: PAN card, Aadhaar (for address/identity - we never store the number), " +
    "bank statements (usually 3-6 months), income proof (salary slips or ITR/GST returns for self-employed), " +
    "and an address proof.";

  if (!hasResult(context) || !context.lenderMatches || context.lenderMatches.length === 0) {
    return `${generic} ${hasResult(context) ? "" : NO_RESULT_NUDGE}`.trim();
  }

  const topMatch = context.lenderMatches[0];
  const docs = topMatch.requiredDocs.length > 0 ? topMatch.requiredDocs.join(", ") : "the usual KYC set";
  return `${generic}\n\nFor ${topMatch.lenderName}, your top match, you'd typically need: ${docs}.`;
}

function lenderReply(context: AdvisorContext): string {
  if (!hasResult(context)) {
    return (
      "I match you against every active lender product for your loan type and show every offer that fits - " +
      `not just the highest-paying ones. ${NO_RESULT_NUDGE}`
    );
  }
  if (!context.lenderMatches || context.lenderMatches.length === 0) {
    return (
      "I couldn't find a matching lender product for your current request amount and loan type. " +
      "Try adjusting the loan amount on the results page, or check back soon as we add more lender products."
    );
  }
  const lines = context.lenderMatches.slice(0, 3).map((match) => {
    const badge = match.badges.length > 0 ? ` (${match.badges.join(", ")})` : "";
    return `- ${match.lenderName}: ${match.interestRateLow}%-${match.interestRateHigh}% p.a., ${match.approvalChance} approval chance${badge}`;
  });
  return `Here are your top matched lenders for a ${context.loanType ?? ""} loan:\n${lines.join("\n")}\n\nYou can see full details and apply from your results page.`;
}

function emiReply(context: AdvisorContext): string {
  if (!hasResult(context)) {
    return (
      "Once you run the eligibility check, I'll suggest a loan amount, EMI and tenure that should fit comfortably " +
      `within your monthly budget (keeping your total EMIs under roughly 50% of your income). ${NO_RESULT_NUDGE}`
    );
  }
  return (
    `Based on your income and existing obligations, a comfortable suggestion is around ${formatCurrency(context.suggestedAmount ?? 0)} ` +
    `over ${context.suggestedTenureMonths} months, working out to about ${formatCurrency(context.suggestedEmi ?? 0)} per month at an indicative rate of ${context.indicativeInterestRate}% p.a. ` +
    "You can ask for a different amount when you apply - just keep in mind a higher EMI will lower your approval chances."
  );
}

function rateReply(context: AdvisorContext): string {
  if (!hasResult(context)) {
    return (
      "Interest rates depend on the lender, your credit score, income and the loan type - they typically range " +
      `from around 9% for secured loans like home or car loans to 24% for unsecured personal loans. ${NO_RESULT_NUDGE}`
    );
  }
  const range =
    context.lenderMatches && context.lenderMatches.length > 0
      ? `Across your matched lenders, rates range from ${Math.min(...context.lenderMatches.map((m) => m.interestRateLow))}% to ${Math.max(...context.lenderMatches.map((m) => m.interestRateHigh))}%.`
      : "";
  return (
    `Based on your profile, an indicative rate of around ${context.indicativeInterestRate}% p.a. is realistic. ${range} ` +
    "A better credit score, lower DTI and a longer banking relationship can all help you get closer to the lower end of that range."
  );
}

function dtiReply(context: AdvisorContext): string {
  const explanation =
    "DTI / FOIR (debt-to-income or fixed obligation to income ratio) is the share of your monthly income that goes " +
    "towards EMIs and other fixed obligations. Most lenders prefer this to stay under 40-50% including the new loan.";

  if (!hasResult(context)) {
    return `${explanation} ${NO_RESULT_NUDGE}`;
  }
  const pct = Math.round((context.dti ?? 0) * 100);
  const verdict =
    pct <= 35
      ? "That's healthy and gives you room for a new EMI."
      : pct <= 50
        ? "That's manageable, but keeping new EMIs modest will help your approval chances."
        : "That's on the higher side - reducing existing EMIs before applying could meaningfully improve your eligibility.";
  return `${explanation}\n\nYour current DTI is about ${pct}%. ${verdict}`;
}

function applyReply(context: AdvisorContext): string {
  if (!hasResult(context)) {
    return (
      "Start with the free eligibility check (\"Check Eligibility\") - it takes about 5 minutes and gives you a score, " +
      "a list of matched lenders, and a checklist of documents. From there you can apply directly with the lender of your choice."
    );
  }
  return (
    "From your results page you can review your matched lenders, see the documents each one needs, and apply directly. " +
    "Keep your PAN, Aadhaar, bank statements and income proof handy - having these ready speeds up approval significantly."
  );
}

const FALLBACK_REPLY =
  "I can help with: your eligibility score and approval chances, how to improve them, documents you'll need, " +
  "which lenders match your profile, suggested loan amount/EMI/tenure, interest rates, and your debt-to-income ratio. " +
  "What would you like to know?";

/**
 * Deterministic, keyword-driven responses grounded in the borrower's latest
 * eligibility result (if any). Used as the default advisor and as the
 * fallback when no LLM key is configured or the LLM call fails.
 */
export function generateRuleBasedReply(message: string, context: AdvisorContext): string {
  if (GREETING_PATTERN.test(message)) return greetingReply(context);
  if (IMPROVE_PATTERN.test(message)) return improveReply(context);
  if (DOCUMENT_PATTERN.test(message)) return documentsReply(context);
  if (DTI_PATTERN.test(message)) return dtiReply(context);
  if (LENDER_PATTERN.test(message)) return lenderReply(context);
  if (EMI_PATTERN.test(message)) return emiReply(context);
  if (RATE_PATTERN.test(message)) return rateReply(context);
  if (SCORE_PATTERN.test(message)) return scoreReply(context);
  if (APPLY_PATTERN.test(message)) return applyReply(context);
  return FALLBACK_REPLY;
}
