import "server-only";

import type { ApprovalBand } from "@/lib/engine/types";
import { createAdminClient } from "@/lib/supabase/admin";
import type { LeadStatus } from "@/lib/supabase/types";

export interface LenderOfferSummary {
  id: string;
  productId: string;
  productType: string;
  approvalChance: ApprovalBand;
  interestRate: number;
  processingFee: number;
  expectedDays: number;
  badges: string[];
}

export interface LenderLeadSummary {
  id: string;
  fullName: string;
  mobileMasked: string;
  city: string | null;
  status: LeadStatus;
  createdAt: string;
  score: number | null;
  approvalBand: ApprovalBand | null;
  suggestedAmount: number | null;
  offers: LenderOfferSummary[];
}

export interface LenderStats {
  totalLeads: number;
  highChance: number;
  mediumChance: number;
  lowChance: number;
  byStatus: Record<LeadStatus, number>;
}

export interface LenderNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface LenderLeadDetail extends LenderLeadSummary {
  dti: number | null;
  profile: {
    requirements: Record<string, unknown>;
    employment: Record<string, unknown>;
    financials: Record<string, unknown>;
    credit: Record<string, unknown>;
    banking: Record<string, unknown>;
  } | null;
  notes: LenderNote[];
}

function parseBadges(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Loads every lead that has a `lender_offers` row for one of this lender's
 * products - this is the lender-portal equivalent of
 * `private.lead_visible_to_current_lender`, computed app-side since the
 * lender portal uses the same admin-client + session-check pattern as the
 * rest of the app rather than direct PostgREST/RLS access.
 */
export async function getLenderLeads(lenderId: string): Promise<LenderLeadSummary[]> {
  const admin = createAdminClient();

  const { data: products } = await admin
    .from("lender_products")
    .select("id, product_type")
    .eq("lender_id", lenderId);

  const productIds = (products ?? []).map((product) => product.id);
  if (productIds.length === 0) {
    return [];
  }

  const productTypeById = new Map((products ?? []).map((product) => [product.id, product.product_type]));

  const { data: offerRows } = await admin
    .from("lender_offers")
    .select("id, lead_id, lender_product_id, approval_chance, interest_rate, processing_fee, expected_days, badges, created_at")
    .in("lender_product_id", productIds)
    .order("created_at", { ascending: false });

  if (!offerRows || offerRows.length === 0) {
    return [];
  }

  const offersByLead = new Map<string, LenderOfferSummary[]>();
  for (const row of offerRows) {
    const existing = offersByLead.get(row.lead_id) ?? [];
    existing.push({
      id: row.id,
      productId: row.lender_product_id,
      productType: productTypeById.get(row.lender_product_id) ?? "",
      approvalChance: row.approval_chance as ApprovalBand,
      interestRate: row.interest_rate,
      processingFee: row.processing_fee,
      expectedDays: row.expected_days,
      badges: parseBadges(row.badges),
    });
    offersByLead.set(row.lead_id, existing);
  }

  const leadIds = Array.from(offersByLead.keys());

  const [{ data: leadRows }, { data: resultRows }] = await Promise.all([
    admin
      .from("leads")
      .select("id, full_name, mobile_masked, city, status, created_at")
      .in("id", leadIds),
    admin
      .from("eligibility_results")
      .select("lead_id, score, approval_band, suggested_amount, created_at")
      .in("lead_id", leadIds)
      .order("created_at", { ascending: false }),
  ]);

  const latestResultByLead = new Map<string, { score: number; approvalBand: ApprovalBand; suggestedAmount: number }>();
  for (const row of resultRows ?? []) {
    if (!latestResultByLead.has(row.lead_id)) {
      latestResultByLead.set(row.lead_id, {
        score: row.score,
        approvalBand: row.approval_band as ApprovalBand,
        suggestedAmount: row.suggested_amount,
      });
    }
  }

  return (leadRows ?? [])
    .map((lead) => {
      const latest = latestResultByLead.get(lead.id) ?? null;
      return {
        id: lead.id,
        fullName: lead.full_name,
        mobileMasked: lead.mobile_masked,
        city: lead.city,
        status: lead.status,
        createdAt: lead.created_at,
        score: latest?.score ?? null,
        approvalBand: latest?.approvalBand ?? null,
        suggestedAmount: latest?.suggestedAmount ?? null,
        offers: offersByLead.get(lead.id) ?? [],
      };
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getLenderStats(lenderId: string): Promise<LenderStats> {
  const leads = await getLenderLeads(lenderId);

  const byStatus: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    interested: 0,
    applied: 0,
    approved: 0,
    disbursed: 0,
    rejected: 0,
  };

  let highChance = 0;
  let mediumChance = 0;
  let lowChance = 0;

  for (const lead of leads) {
    byStatus[lead.status] += 1;
    const bestChance = lead.offers
      .map((offer) => offer.approvalChance)
      .sort((a, b) => (a === "High" ? -1 : b === "High" ? 1 : a === "Medium" ? -1 : 1))[0];
    if (bestChance === "High") highChance += 1;
    else if (bestChance === "Medium") mediumChance += 1;
    else if (bestChance === "Low") lowChance += 1;
  }

  return { totalLeads: leads.length, highChance, mediumChance, lowChance, byStatus };
}

export async function getLenderLeadDetail(
  lenderId: string,
  leadId: string,
  appUserId?: string,
): Promise<LenderLeadDetail | null> {
  const leads = await getLenderLeads(lenderId);
  const summary = leads.find((lead) => lead.id === leadId);
  if (!summary) {
    return null;
  }

  const admin = createAdminClient();

  const [{ data: profileRow }, { data: resultRows }, { data: activityRows }] = await Promise.all([
    admin
      .from("lead_profiles")
      .select("requirements, employment, financials, credit, banking")
      .eq("lead_id", leadId)
      .maybeSingle(),
    admin
      .from("eligibility_results")
      .select("dti, created_at")
      .eq("lead_id", leadId)
      .order("created_at", { ascending: false })
      .limit(1),
    appUserId
      ? admin
          .from("activities")
          .select("id, body, created_at")
          .eq("lead_id", leadId)
          .eq("type", "note")
          .eq("created_by", appUserId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  return {
    ...summary,
    dti: resultRows?.[0]?.dti ?? null,
    profile: profileRow
      ? {
          requirements: asRecord(profileRow.requirements),
          employment: asRecord(profileRow.employment),
          financials: asRecord(profileRow.financials),
          credit: asRecord(profileRow.credit),
          banking: asRecord(profileRow.banking),
        }
      : null,
    notes: (activityRows ?? []).map((row) => ({
      id: row.id,
      body: row.body ?? "",
      createdAt: row.created_at,
    })),
  };
}
