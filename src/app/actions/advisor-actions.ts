"use server";

import { z } from "zod";
import { generateAdvisorReply } from "@/lib/advisor";
import type { AdvisorContext } from "@/lib/advisor/types";
import { getEligibilityResult } from "@/lib/results/get-eligibility-result";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2000),
});

const sendMessageSchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
  resultId: z.string().uuid().optional(),
});

export interface SendAdvisorMessageResult {
  success: boolean;
  error?: string;
  reply?: string;
}

/**
 * Generates the advisor's next reply for the given conversation. If a
 * `resultId` is provided, the borrower's latest eligibility result is loaded
 * and used to ground the reply (score, suggested EMI, matched lenders, etc).
 */
export async function sendAdvisorMessageAction(input: {
  messages: { role: "user" | "assistant"; content: string }[];
  resultId?: string;
}): Promise<SendAdvisorMessageResult> {
  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  let context: AdvisorContext = {};

  if (parsed.data.resultId) {
    const result = await getEligibilityResult(parsed.data.resultId);
    if (result) {
      context = {
        fullName: result.fullName,
        loanType: result.loanType,
        loanAmount: result.loanAmount,
        score: result.score,
        approvalBand: result.approvalBand,
        approvalPctLow: result.approvalPctLow,
        approvalPctHigh: result.approvalPctHigh,
        dti: result.dti,
        suggestedAmount: result.suggestedAmount,
        suggestedEmi: result.suggestedEmi,
        suggestedTenureMonths: result.suggestedTenureMonths,
        indicativeInterestRate: result.indicativeInterestRate,
        helps: result.helps,
        improve: result.improve,
        lenderMatches: result.lenderMatches,
      };
    }
  }

  const reply = await generateAdvisorReply(parsed.data.messages, context);

  return { success: true, reply };
}
