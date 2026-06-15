import "server-only";

import { ADVISOR_DISCLAIMER } from "@/lib/advisor/guardrails";
import type { AdvisorContext, AdvisorMessage } from "@/lib/advisor/types";
import { formatCurrency } from "@/lib/format";

const DEFAULT_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const REQUEST_TIMEOUT_MS = 15_000;

function buildSystemPrompt(context: AdvisorContext): string {
  const lines: string[] = [
    "You are the LoanPilot AI advisor, a friendly assistant for borrowers using an Indian loan discovery platform.",
    "LoanPilot AI is a loan aggregator and Lending Service Provider, not a lender or a bank.",
    "Rules you must always follow:",
    "- Never guarantee approval, a specific interest rate, or a specific loan amount - lenders decide after their own verification.",
    "- Never claim to pull, check or access a real credit bureau report (CIBIL, Experian, etc).",
    "- Never ask the borrower for full ID numbers (Aadhaar, PAN, account numbers) or store them.",
    "- For complaints, fraud or grievances, direct the borrower to the Grievance Officer instead of trying to resolve it yourself.",
    "- Stay focused on loans, credit health, eligibility, documents and the LoanPilot AI platform. Politely decline unrelated requests.",
    "- Keep replies concise (2-4 short paragraphs or a short list), friendly and in plain language suitable for first-time borrowers.",
    `- Always be consistent with this disclaimer: "${ADVISOR_DISCLAIMER}"`,
  ];

  if (typeof context.score === "number") {
    lines.push("", "The borrower's latest eligibility result:");
    lines.push(`- Name: ${context.fullName ?? "the borrower"}`);
    lines.push(`- Loan type: ${context.loanType ?? "unknown"}, requested amount: ${context.loanAmount ? formatCurrency(context.loanAmount) : "unknown"}`);
    lines.push(`- Eligibility score: ${context.score}/100 (${context.approvalBand} approval band, ~${context.approvalPctLow}-${context.approvalPctHigh}% approval chance)`);
    lines.push(`- Debt-to-income ratio: ${Math.round((context.dti ?? 0) * 100)}%`);
    lines.push(
      `- Suggested loan: ${formatCurrency(context.suggestedAmount ?? 0)} over ${context.suggestedTenureMonths} months at ~${context.indicativeInterestRate}% p.a., EMI ~${formatCurrency(context.suggestedEmi ?? 0)}/month`,
    );
    if (context.helps && context.helps.length > 0) {
      lines.push(`- What is helping: ${context.helps.join("; ")}`);
    }
    if (context.improve && context.improve.length > 0) {
      lines.push(`- What could improve the score: ${context.improve.join("; ")}`);
    }
    if (context.lenderMatches && context.lenderMatches.length > 0) {
      const top = context.lenderMatches.slice(0, 3);
      lines.push(
        `- Top matched lenders: ${top
          .map((m) => `${m.lenderName} (${m.interestRateLow}-${m.interestRateHigh}% p.a., ${m.approvalChance} chance)`)
          .join("; ")}`,
      );
    }
  } else {
    lines.push("", "The borrower has not run an eligibility check yet - encourage them to do so for personalised numbers.");
  }

  return lines.join("\n");
}

/**
 * Calls the configured LLM provider (OpenAI-compatible chat completions API)
 * to generate a reply grounded in the borrower's eligibility context. Returns
 * `null` if no `LLM_API_KEY` is configured or if the call fails for any
 * reason, so the caller can fall back to the deterministic rules engine.
 */
export async function generateLlmReply(
  messages: AdvisorMessage[],
  context: AdvisorContext,
): Promise<string | null> {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return null;
  }

  const apiUrl = process.env.LLM_API_URL ?? DEFAULT_API_URL;
  const model = process.env.LLM_MODEL ?? DEFAULT_MODEL;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 400,
        messages: [
          { role: "system", content: buildSystemPrompt(context) },
          ...messages.map((message) => ({ role: message.role, content: message.content })),
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const reply = data.choices?.[0]?.message?.content?.trim();
    return reply || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
