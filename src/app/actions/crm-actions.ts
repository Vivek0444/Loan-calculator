"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth/session";
import { LEAD_STATUSES } from "@/lib/dashboard/constants";
import { sendWhatsAppMessage } from "@/lib/providers/whatsapp";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActivityType, LeadStatus } from "@/lib/supabase/types";
import { buildStatusChangeMessage } from "@/lib/whatsapp/summary";

export interface CrmActionResult {
  success: boolean;
  error?: string;
}

const ACTIVITY_TYPE_VALUES: ActivityType[] = ["note", "call", "status_change", "whatsapp", "email"];

async function requireStaff(): Promise<CrmActionResult & { appUserId?: string }> {
  const session = await getStaffSession();
  if (!session || session.role === "lender") {
    return { success: false, error: "You must be signed in as staff to do this." };
  }
  return { success: true, appUserId: session.appUserId };
}

const updateStatusSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum(LEAD_STATUSES as [LeadStatus, ...LeadStatus[]]),
});

export async function updateLeadStatusAction(input: {
  leadId: string;
  status: string;
}): Promise<CrmActionResult> {
  const auth = await requireStaff();
  if (!auth.success || !auth.appUserId) return auth;

  const parsed = updateStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid status" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("leads")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { success: false, error: "Could not update status" };
  }

  await admin.from("activities").insert({
    lead_id: parsed.data.leadId,
    type: "status_change",
    body: `Status changed to "${parsed.data.status}"`,
    created_by: auth.appUserId,
  });

  await admin.from("audit_logs").insert({
    actor: auth.appUserId,
    action: "lead.status_changed",
    entity: "leads",
    entity_id: parsed.data.leadId,
    meta: { status: parsed.data.status },
  });

  const { data: leadRow } = await admin
    .from("leads")
    .select("full_name, mobile_masked")
    .eq("id", parsed.data.leadId)
    .maybeSingle();

  if (leadRow) {
    const sendResult = await sendWhatsAppMessage({
      to: leadRow.mobile_masked,
      body: buildStatusChangeMessage(leadRow.full_name, parsed.data.status),
    });

    if (sendResult.success) {
      await admin.from("activities").insert({
        lead_id: parsed.data.leadId,
        type: "whatsapp",
        body: `Sent status update ("${parsed.data.status}") via WhatsApp to ${leadRow.mobile_masked}`,
        created_by: auth.appUserId,
      });
    }
  }

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");

  return { success: true };
}

const assignLeadSchema = z.object({
  leadId: z.string().uuid(),
  assignedTo: z.string().uuid().nullable(),
});

export async function assignLeadAction(input: {
  leadId: string;
  assignedTo: string | null;
}): Promise<CrmActionResult> {
  const auth = await requireStaff();
  if (!auth.success || !auth.appUserId) return auth;

  const parsed = assignLeadSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid assignment" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("leads")
    .update({ assigned_to: parsed.data.assignedTo, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { success: false, error: "Could not update assignment" };
  }

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);
  revalidatePath("/dashboard/leads");

  return { success: true };
}

const addActivitySchema = z.object({
  leadId: z.string().uuid(),
  type: z.enum(ACTIVITY_TYPE_VALUES as [ActivityType, ...ActivityType[]]),
  body: z.string().trim().min(1, "Enter a note").max(2000),
});

export async function addActivityAction(input: {
  leadId: string;
  type: string;
  body: string;
}): Promise<CrmActionResult> {
  const auth = await requireStaff();
  if (!auth.success || !auth.appUserId) return auth;

  const parsed = addActivitySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("activities").insert({
    lead_id: parsed.data.leadId,
    type: parsed.data.type,
    body: parsed.data.body,
    created_by: auth.appUserId,
  });

  if (error) {
    return { success: false, error: "Could not save activity" };
  }

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);

  return { success: true };
}

const addReminderSchema = z.object({
  leadId: z.string().uuid(),
  dueAt: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function addReminderAction(input: {
  leadId: string;
  dueAt: string;
  note?: string;
}): Promise<CrmActionResult> {
  const auth = await requireStaff();
  if (!auth.success || !auth.appUserId) return auth;

  const parsed = addReminderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("reminders").insert({
    lead_id: parsed.data.leadId,
    due_at: new Date(parsed.data.dueAt).toISOString(),
    note: parsed.data.note || null,
    created_by: auth.appUserId,
  });

  if (error) {
    return { success: false, error: "Could not save reminder" };
  }

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);

  return { success: true };
}

const toggleReminderSchema = z.object({
  reminderId: z.string().uuid(),
  leadId: z.string().uuid(),
  done: z.boolean(),
});

export async function toggleReminderAction(input: {
  reminderId: string;
  leadId: string;
  done: boolean;
}): Promise<CrmActionResult> {
  const auth = await requireStaff();
  if (!auth.success) return auth;

  const parsed = toggleReminderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("reminders")
    .update({ done: parsed.data.done })
    .eq("id", parsed.data.reminderId);

  if (error) {
    return { success: false, error: "Could not update reminder" };
  }

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);

  return { success: true };
}
