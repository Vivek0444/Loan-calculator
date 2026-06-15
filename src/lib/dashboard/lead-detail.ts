import "server-only";

import type { ApprovalBand } from "@/lib/engine/types";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActivityType, AppRole, LeadStatus } from "@/lib/supabase/types";

export interface LeadActivity {
  id: string;
  type: ActivityType;
  body: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface LeadReminder {
  id: string;
  dueAt: string;
  note: string | null;
  done: boolean;
}

export interface LeadEligibilitySummary {
  id: string;
  score: number;
  approvalBand: ApprovalBand;
  approvalPctLow: number;
  approvalPctHigh: number;
  suggestedAmount: number;
  suggestedEmi: number;
  suggestedTenureMonths: number;
  dti: number;
  createdAt: string;
}

export interface LeadDetail {
  id: string;
  fullName: string;
  mobileMasked: string;
  email: string | null;
  city: string | null;
  status: LeadStatus;
  source: string;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
  profile: {
    loanType: string;
    requirements: Record<string, unknown>;
    profile: Record<string, unknown>;
    employment: Record<string, unknown>;
    financials: Record<string, unknown>;
    credit: Record<string, unknown>;
    banking: Record<string, unknown>;
    docReadiness: Record<string, unknown>;
  } | null;
  latestResult: LeadEligibilitySummary | null;
  activities: LeadActivity[];
  reminders: LeadReminder[];
}

export interface StaffOption {
  id: string;
  name: string;
  role: AppRole;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export async function getLeadDetail(leadId: string): Promise<LeadDetail | null> {
  const admin = createAdminClient();

  const { data: lead } = await admin
    .from("leads")
    .select("id, full_name, mobile_masked, email, city, status, source, assigned_to, created_at, updated_at")
    .eq("id", leadId)
    .maybeSingle();

  if (!lead) {
    return null;
  }

  const [{ data: profileRow }, { data: resultRows }, { data: activityRows }, { data: reminderRows }] =
    await Promise.all([
      admin
        .from("lead_profiles")
        .select("loan_type, requirements, profile, employment, financials, credit, banking, doc_readiness")
        .eq("lead_id", leadId)
        .maybeSingle(),
      admin
        .from("eligibility_results")
        .select(
          "id, score, approval_band, approval_pct_low, approval_pct_high, suggested_amount, suggested_emi, suggested_tenure_months, dti, created_at",
        )
        .eq("lead_id", leadId)
        .order("created_at", { ascending: false })
        .limit(1),
      admin
        .from("activities")
        .select("id, type, body, created_by, created_at")
        .eq("lead_id", leadId)
        .order("created_at", { ascending: false }),
      admin
        .from("reminders")
        .select("id, due_at, note, done")
        .eq("lead_id", leadId)
        .order("due_at", { ascending: true }),
    ]);

  const latestResult = resultRows?.[0]
    ? {
        id: resultRows[0].id,
        score: resultRows[0].score,
        approvalBand: resultRows[0].approval_band as ApprovalBand,
        approvalPctLow: resultRows[0].approval_pct_low,
        approvalPctHigh: resultRows[0].approval_pct_high,
        suggestedAmount: resultRows[0].suggested_amount,
        suggestedEmi: resultRows[0].suggested_emi,
        suggestedTenureMonths: resultRows[0].suggested_tenure_months,
        dti: resultRows[0].dti,
        createdAt: resultRows[0].created_at,
      }
    : null;

  return {
    id: lead.id,
    fullName: lead.full_name,
    mobileMasked: lead.mobile_masked,
    email: lead.email,
    city: lead.city,
    status: lead.status,
    source: lead.source,
    assignedTo: lead.assigned_to,
    createdAt: lead.created_at,
    updatedAt: lead.updated_at,
    profile: profileRow
      ? {
          loanType: profileRow.loan_type,
          requirements: asRecord(profileRow.requirements),
          profile: asRecord(profileRow.profile),
          employment: asRecord(profileRow.employment),
          financials: asRecord(profileRow.financials),
          credit: asRecord(profileRow.credit),
          banking: asRecord(profileRow.banking),
          docReadiness: asRecord(profileRow.doc_readiness),
        }
      : null,
    latestResult,
    activities: (activityRows ?? []).map((activity) => ({
      id: activity.id,
      type: activity.type,
      body: activity.body,
      createdBy: activity.created_by,
      createdAt: activity.created_at,
    })),
    reminders: (reminderRows ?? []).map((reminder) => ({
      id: reminder.id,
      dueAt: reminder.due_at,
      note: reminder.note,
      done: reminder.done,
    })),
  };
}

export async function getStaffOptions(): Promise<StaffOption[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("app_users")
    .select("id, name, role")
    .in("role", ["admin", "agent"])
    .order("name");

  return (data ?? []).map((user) => ({ id: user.id, name: user.name, role: user.role }));
}
