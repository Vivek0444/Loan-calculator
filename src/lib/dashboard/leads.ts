import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { ApprovalBand } from "@/lib/engine/types";
import type { LeadStatus } from "@/lib/supabase/types";

export interface LeadListItem {
  id: string;
  fullName: string;
  mobileMasked: string;
  email: string | null;
  city: string | null;
  status: LeadStatus;
  source: string;
  createdAt: string;
  latestScore: number | null;
  latestApprovalBand: ApprovalBand | null;
}

export interface LeadListFilters {
  status?: LeadStatus;
  query?: string;
}

export async function getLeadsList(filters: LeadListFilters = {}): Promise<LeadListItem[]> {
  const admin = createAdminClient();

  let query = admin
    .from("leads")
    .select("id, full_name, mobile_masked, email, city, status, source, created_at")
    .order("created_at", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.query) {
    query = query.or(`full_name.ilike.%${filters.query}%,email.ilike.%${filters.query}%`);
  }

  const { data: leads } = await query;

  if (!leads || leads.length === 0) {
    return [];
  }

  const { data: results } = await admin
    .from("eligibility_results")
    .select("lead_id, score, approval_band, created_at")
    .in("lead_id", leads.map((lead) => lead.id))
    .order("created_at", { ascending: false });

  const latestByLead = new Map<string, { score: number; approval_band: string }>();
  for (const result of results ?? []) {
    if (!latestByLead.has(result.lead_id)) {
      latestByLead.set(result.lead_id, { score: result.score, approval_band: result.approval_band });
    }
  }

  return leads.map((lead) => {
    const latest = latestByLead.get(lead.id);
    return {
      id: lead.id,
      fullName: lead.full_name,
      mobileMasked: lead.mobile_masked,
      email: lead.email,
      city: lead.city,
      status: lead.status,
      source: lead.source,
      createdAt: lead.created_at,
      latestScore: latest?.score ?? null,
      latestApprovalBand: (latest?.approval_band as ApprovalBand | undefined) ?? null,
    };
  });
}
