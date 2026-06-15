"use server";

import { z } from "zod";
import { sendWhatsAppMessage } from "@/lib/providers/whatsapp";
import { getEligibilityResult } from "@/lib/results/get-eligibility-result";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildEligibilitySummaryMessage } from "@/lib/whatsapp/summary";

export interface SendWhatsAppResult {
  success: boolean;
  error?: string;
}

const sendSummarySchema = z.object({ resultId: z.string().uuid() });

/**
 * Borrower-facing action triggered from the results page "Send summary on
 * WhatsApp" button. Sends the loan health snapshot to the lead's masked
 * mobile number via the mocked WhatsApp provider and logs it as an activity.
 */
export async function sendResultSummaryWhatsAppAction(resultId: string): Promise<SendWhatsAppResult> {
  const parsed = sendSummarySchema.safeParse({ resultId });
  if (!parsed.success) {
    return { success: false, error: "Invalid result id" };
  }

  const result = await getEligibilityResult(parsed.data.resultId);
  if (!result) {
    return { success: false, error: "Result not found" };
  }

  const admin = createAdminClient();
  const { data: leadRow } = await admin
    .from("leads")
    .select("mobile_masked")
    .eq("id", result.leadId)
    .maybeSingle();

  if (!leadRow) {
    return { success: false, error: "Lead not found" };
  }

  const sendResult = await sendWhatsAppMessage({
    to: leadRow.mobile_masked,
    body: buildEligibilitySummaryMessage(result),
  });

  if (!sendResult.success) {
    return { success: false, error: "Could not send WhatsApp message" };
  }

  await admin.from("activities").insert({
    lead_id: result.leadId,
    type: "whatsapp",
    body: `Sent loan health summary via WhatsApp to ${leadRow.mobile_masked}`,
    created_by: null,
  });

  return { success: true };
}
