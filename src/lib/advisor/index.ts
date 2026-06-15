import "server-only";

import { checkGuardrails } from "@/lib/advisor/guardrails";
import { generateLlmReply } from "@/lib/advisor/llm";
import { generateRuleBasedReply } from "@/lib/advisor/rules-engine";
import type { AdvisorContext, AdvisorMessage } from "@/lib/advisor/types";

export { ADVISOR_DISCLAIMER } from "@/lib/advisor/guardrails";
export type { AdvisorContext, AdvisorMessage } from "@/lib/advisor/types";

/**
 * Generates the advisor's reply to the latest message in `messages`.
 * Order of precedence: guardrails (safety/scope) -> LLM (if configured) ->
 * deterministic rules engine grounded in `context`.
 */
export async function generateAdvisorReply(
  messages: AdvisorMessage[],
  context: AdvisorContext,
): Promise<string> {
  const latest = messages[messages.length - 1];
  const guardrail = latest ? checkGuardrails(latest.content) : { triggered: false };

  if (guardrail.triggered && guardrail.reply) {
    return guardrail.reply;
  }

  const llmReply = await generateLlmReply(messages, context);
  if (llmReply) {
    return llmReply;
  }

  return generateRuleBasedReply(latest?.content ?? "", context);
}
