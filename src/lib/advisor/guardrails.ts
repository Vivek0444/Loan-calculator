import { GRIEVANCE_OFFICER } from "@/config/site";

export type GuardrailReason = "guarantee" | "grievance" | "off_topic" | "credit_pull" | "personal_data";

const GUARANTEE_PATTERN =
  /\b(guarantee|100\s*%|definitely|for sure|promise|assured?)\b.*\b(approv|loan|eligib|qualify)\b|\b(approv|loan|eligib|qualify).*\b(guarantee|100\s*%|definitely|for sure|promise|assured?)\b/i;

const GRIEVANCE_PATTERN = /\b(complain|complaint|grievance|fraud|cheated|scam|harass|legal action|report (you|this))\b/i;

const CREDIT_PULL_PATTERN = /\b(pull|check|run|fetch) (my )?(cibil|credit (report|score|bureau))\b/i;

const PERSONAL_DATA_PATTERN =
  /\b(aadhaar|pan) (number|no\.?)\b.*\b\d{4,}\b|\b\d{4}\s?\d{4}\s?\d{4}\b|\b[A-Z]{5}\d{4}[A-Z]\b/i;

const LOAN_RELATED_PATTERN =
  /\b(loan|emi|interest|credit|cibil|score|eligib|lender|bank|nbfc|income|salary|dti|foir|approval|tenure|amount|document|kyc|apply|application|repay|debt|finance|disburs|advisor)\b/i;

const OFF_TOPIC_TRIGGER_PATTERN =
  /\b(recipe|joke|poem|weather|movie|song|translate|write (me )?(a |some )?code|stock tips?|crypto|election|sports score)\b/i;

export interface GuardrailResult {
  triggered: boolean;
  reason?: GuardrailReason;
  reply?: string;
}

/**
 * Lightweight, deterministic guardrails applied to every borrower message
 * before it reaches the rules engine or LLM. These keep the advisor inside
 * its mandate: educational guidance grounded in the borrower's own
 * eligibility result, never a guarantee of approval, never a real credit
 * bureau pull, and never a substitute for the grievance process.
 */
export function checkGuardrails(message: string): GuardrailResult {
  if (PERSONAL_DATA_PATTERN.test(message)) {
    return {
      triggered: true,
      reason: "personal_data",
      reply:
        "Please don't share full ID numbers (Aadhaar, PAN, account numbers) here - this chat isn't a secure channel for that. " +
        "I only need to know whether you have a document available, not its number, to help with your eligibility.",
    };
  }

  if (CREDIT_PULL_PATTERN.test(message)) {
    return {
      triggered: true,
      reason: "credit_pull",
      reply:
        "I can't pull your credit report from CIBIL or any bureau - LoanPilot AI works from the score you tell us yourself. " +
        "If you'd like, you can check your free CIBIL score on their website and share it with me to refine your eligibility estimate.",
    };
  }

  if (GUARANTEE_PATTERN.test(message)) {
    return {
      triggered: true,
      reason: "guarantee",
      reply:
        "I can't guarantee approval, an interest rate, or a loan amount - those are decided by the lender after their own verification. " +
        "What I can do is give you an indicative estimate based on your profile and show you which lenders are the best fit. Want me to walk through that?",
    };
  }

  if (GRIEVANCE_PATTERN.test(message)) {
    return {
      triggered: true,
      reason: "grievance",
      reply:
        `I'm sorry to hear that. For complaints, fraud reports or disputes, please contact our Grievance Officer ` +
        `${GRIEVANCE_OFFICER.name} at ${GRIEVANCE_OFFICER.email} or ${GRIEVANCE_OFFICER.phone} so it can be formally logged and investigated. ` +
        "I'm not able to handle grievances in this chat, but I'm happy to keep helping with general loan questions.",
    };
  }

  if (OFF_TOPIC_TRIGGER_PATTERN.test(message) && !LOAN_RELATED_PATTERN.test(message)) {
    return {
      triggered: true,
      reason: "off_topic",
      reply:
        "I'm focused on helping with loan eligibility, credit health and choosing lenders on LoanPilot AI - I'm not able to help with that. " +
        "Is there anything about your loan application I can help with?",
    };
  }

  return { triggered: false };
}

export const ADVISOR_DISCLAIMER =
  "I'm an AI assistant giving general, educational guidance based on rules and the details you've shared - not a credit decision, financial advice, or a guarantee. " +
  "Final eligibility, rates and approval are decided by the lender.";
