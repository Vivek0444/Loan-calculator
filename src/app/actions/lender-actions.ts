"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth/session";
import { getLenderLeadDetail } from "@/lib/lender-portal/leads";
import { createAdminClient } from "@/lib/supabase/admin";

export interface LenderActionResult {
  success: boolean;
  error?: string;
}

const addNoteSchema = z.object({
  leadId: z.string().uuid(),
  body: z.string().trim().min(1, "Enter a note").max(2000),
});

export async function addLenderNoteAction(input: {
  leadId: string;
  body: string;
}): Promise<LenderActionResult> {
  const session = await getStaffSession();
  if (!session || session.role !== "lender" || !session.lenderId) {
    return { success: false, error: "You must be signed in as a lender to do this." };
  }

  const parsed = addNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const visible = await getLenderLeadDetail(session.lenderId, parsed.data.leadId);
  if (!visible) {
    return { success: false, error: "Lead not found" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("activities").insert({
    lead_id: parsed.data.leadId,
    type: "note",
    body: parsed.data.body,
    created_by: session.appUserId,
  });

  if (error) {
    return { success: false, error: "Could not save note" };
  }

  revalidatePath(`/lender/leads/${parsed.data.leadId}`);

  return { success: true };
}
