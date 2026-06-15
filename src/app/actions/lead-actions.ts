"use server";

import { cookies, headers } from "next/headers";
import { CONSENT_POLICY_VERSION, CONSENT_PURPOSES } from "@/lib/consent";
import { maskMobile, normalizeIndianMobile } from "@/lib/phone";
import { hashMobile } from "@/lib/phone-server";
import { generateOtpChallenge, OTP_COOKIE, verifyOtpChallenge } from "@/lib/providers/otp";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/types";
import { leadCaptureSchema } from "@/lib/validation/eligibility";

export interface RequestOtpResult {
  success: boolean;
  error?: string;
  devOtp?: string;
  mobile?: string;
}

/**
 * Validates the lead capture form, normalizes the mobile number and issues a
 * mock OTP challenge stored in a signed, httpOnly cookie. No data is
 * persisted yet - that happens once the OTP is verified.
 */
export async function requestOtpAction(input: {
  fullName: string;
  mobile: string;
  email?: string;
  consentEligibility: boolean;
  consentMarketing?: boolean;
}): Promise<RequestOtpResult> {
  const parsed = leadCaptureSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const normalized = normalizeIndianMobile(parsed.data.mobile);
  if (!normalized) {
    return { success: false, error: "Enter a valid 10-digit Indian mobile number" };
  }

  const { token, devOtp } = generateOtpChallenge(normalized);
  const cookieStore = await cookies();
  cookieStore.set(OTP_COOKIE.name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: OTP_COOKIE.maxAge,
    path: "/",
  });

  return { success: true, devOtp, mobile: normalized };
}

export interface VerifyOtpResult {
  success: boolean;
  error?: string;
  leadId?: string;
  fullName?: string;
  maskedMobile?: string;
}

/**
 * Verifies the OTP against the signed cookie. On success, creates (or
 * reuses, by mobile hash) a `leads` row, writes the consent ledger entries
 * and an audit log entry, all via the service-role client - the borrower has
 * no Supabase session at this point.
 */
export async function verifyOtpAndCreateLeadAction(input: {
  fullName: string;
  mobile: string;
  email?: string;
  consentEligibility: boolean;
  consentMarketing?: boolean;
  otp: string;
}): Promise<VerifyOtpResult> {
  const parsed = leadCaptureSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const normalized = normalizeIndianMobile(parsed.data.mobile);
  if (!normalized) {
    return { success: false, error: "Enter a valid 10-digit Indian mobile number" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(OTP_COOKIE.name)?.value;
  const result = verifyOtpChallenge(token, normalized, input.otp);
  if (result === "expired") {
    return { success: false, error: "This code has expired. Request a new one." };
  }
  if (result !== "valid") {
    return { success: false, error: "Incorrect code. Please try again." };
  }

  cookieStore.delete(OTP_COOKIE.name);

  const mobileMasked = maskMobile(normalized);
  const mobileHash = hashMobile(normalized);
  const admin = createAdminClient();

  const { data: existingLead } = await admin
    .from("leads")
    .select("id")
    .eq("mobile_hash", mobileHash)
    .maybeSingle();

  let leadId = existingLead?.id;

  if (!leadId) {
    const { data: inserted, error } = await admin
      .from("leads")
      .insert({
        full_name: parsed.data.fullName,
        mobile_masked: mobileMasked,
        mobile_hash: mobileHash,
        email: parsed.data.email || null,
        source: "web",
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return { success: false, error: "Could not create your profile. Please try again." };
    }
    leadId = inserted.id;
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = headerStore.get("user-agent");

  const consentRows: Database["public"]["Tables"]["consents"]["Insert"][] = [
    {
      lead_id: leadId,
      purpose: CONSENT_PURPOSES.eligibilityCheck,
      policy_version: CONSENT_POLICY_VERSION,
      granted: parsed.data.consentEligibility,
      ip,
      user_agent: userAgent,
    },
  ];

  if (typeof parsed.data.consentMarketing === "boolean") {
    consentRows.push({
      lead_id: leadId,
      purpose: CONSENT_PURPOSES.marketing,
      policy_version: CONSENT_POLICY_VERSION,
      granted: parsed.data.consentMarketing,
      ip,
      user_agent: userAgent,
    });
  }

  await admin.from("consents").insert(consentRows);

  await admin.from("audit_logs").insert({
    actor: "borrower",
    action: "lead.created",
    entity: "leads",
    entity_id: leadId,
    meta: { source: "web" },
  });

  return {
    success: true,
    leadId,
    fullName: parsed.data.fullName,
    maskedMobile: mobileMasked,
  };
}

export type LeadProfileSection =
  | "requirements"
  | "profile"
  | "employment"
  | "financials"
  | "credit"
  | "banking"
  | "docReadiness";

type LeadProfileInsert = Database["public"]["Tables"]["lead_profiles"]["Insert"];

function buildSectionUpdate(section: LeadProfileSection, data: Json): Partial<LeadProfileInsert> {
  switch (section) {
    case "requirements":
      return { requirements: data };
    case "profile":
      return { profile: data };
    case "employment":
      return { employment: data };
    case "financials":
      return { financials: data };
    case "credit":
      return { credit: data };
    case "banking":
      return { banking: data };
    case "docReadiness":
      return { doc_readiness: data };
  }
}

export interface SaveLeadProfileResult {
  success: boolean;
  error?: string;
  leadProfileId?: string;
}

/**
 * Autosaves a single wizard step into the borrower's `lead_profiles` row.
 * Creates the row on the first save (step 2, "requirements") and updates the
 * relevant jsonb column on subsequent steps.
 */
export async function saveLeadProfileAction(input: {
  leadId: string;
  leadProfileId?: string | null;
  loanType?: string;
  section: LeadProfileSection;
  data: Json;
}): Promise<SaveLeadProfileResult> {
  const admin = createAdminClient();
  const sectionUpdate = buildSectionUpdate(input.section, input.data);

  if (input.leadProfileId) {
    const update: Partial<LeadProfileInsert> = {
      ...sectionUpdate,
      ...(input.loanType ? { loan_type: input.loanType } : {}),
    };
    const { error } = await admin
      .from("lead_profiles")
      .update(update)
      .eq("id", input.leadProfileId);

    if (error) {
      return { success: false, error: "Could not save your progress." };
    }
    return { success: true, leadProfileId: input.leadProfileId };
  }

  const { data: inserted, error } = await admin
    .from("lead_profiles")
    .insert({
      lead_id: input.leadId,
      loan_type: input.loanType ?? "personal",
      ...sectionUpdate,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return { success: false, error: "Could not save your progress." };
  }

  return { success: true, leadProfileId: inserted.id };
}
