import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { LEAD_STATUSES } from "@/lib/dashboard/constants";
import type { LeadStatus } from "@/lib/supabase/types";

export interface DashboardAnalytics {
  totalLeads: number;
  leadsWithEligibility: number;
  averageScore: number;
  approvalBandCounts: Record<"High" | "Medium" | "Low", number>;
  statusCounts: Record<LeadStatus, number>;
  recentLeads: Array<{
    id: string;
    fullName: string;
    mobileMasked: string;
    status: LeadStatus;
    createdAt: string;
  }>;
}

/**
 * Aggregates lead and eligibility data for the dashboard overview. Counts are
 * computed client-side from flat selects rather than Postgres aggregates -
 * fine at this data scale and avoids hand-writing RPC functions for the
 * mocked Supabase schema.
 */
export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const admin = createAdminClient();

  const [{ data: leads }, { data: results }] = await Promise.all([
    admin
      .from("leads")
      .select("id, full_name, mobile_masked, status, created_at")
      .order("created_at", { ascending: false }),
    admin.from("eligibility_results").select("score, approval_band"),
  ]);

  const statusCounts = LEAD_STATUSES.reduce(
    (acc, status) => ({ ...acc, [status]: 0 }),
    {} as Record<LeadStatus, number>,
  );

  for (const lead of leads ?? []) {
    if (lead.status in statusCounts) {
      statusCounts[lead.status as LeadStatus] += 1;
    }
  }

  const approvalBandCounts: Record<"High" | "Medium" | "Low", number> = {
    High: 0,
    Medium: 0,
    Low: 0,
  };
  let scoreSum = 0;

  for (const result of results ?? []) {
    if (result.approval_band in approvalBandCounts) {
      approvalBandCounts[result.approval_band as "High" | "Medium" | "Low"] += 1;
    }
    scoreSum += result.score;
  }

  const averageScore = results && results.length > 0 ? Math.round(scoreSum / results.length) : 0;

  return {
    totalLeads: leads?.length ?? 0,
    leadsWithEligibility: results?.length ?? 0,
    averageScore,
    approvalBandCounts,
    statusCounts,
    recentLeads: (leads ?? []).slice(0, 8).map((lead) => ({
      id: lead.id,
      fullName: lead.full_name,
      mobileMasked: lead.mobile_masked,
      status: lead.status as LeadStatus,
      createdAt: lead.created_at,
    })),
  };
}
