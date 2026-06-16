import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStaffSession } from "@/lib/auth/session";

type Row = Record<string, unknown>;

function fmt(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function flatJson(obj: unknown, prefix = ""): Row {
  if (!obj || typeof obj !== "object") return {};
  const result: Row = {};
  for (const [k, v] of Object.entries(obj as Row)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(result, flatJson(v, key));
    } else {
      result[key] = fmt(v);
    }
  }
  return result;
}

export async function GET() {
  const session = await getStaffSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = createAdminClient();

  const [
    { data: leads },
    { data: profiles },
    { data: eligibility },
    { data: offers },
    { data: activities },
    { data: documents },
    { data: consents },
    { data: lenders },
    { data: products },
    { data: appUsers },
    { data: lenderOffers },
  ] = await Promise.all([
    db.from("leads").select("*").order("created_at", { ascending: false }),
    db.from("lead_profiles").select("*").order("created_at", { ascending: false }),
    db.from("eligibility_results").select("*").order("created_at", { ascending: false }),
    db.from("lender_offers").select("id, lead_id, lender_product_id, approval_chance, interest_rate, processing_fee, expected_days, badges, created_at").order("created_at", { ascending: false }),
    db.from("activities").select("id, lead_id, type, body, created_by, created_at").order("created_at", { ascending: false }),
    db.from("documents").select("*").order("uploaded_at", { ascending: false }),
    db.from("consents").select("*").order("created_at", { ascending: false }),
    db.from("lenders").select("*"),
    db.from("lender_products").select("*"),
    db.from("app_users").select("*"),
    Promise.resolve({ data: null }),
  ]);

  // Build lookup maps
  const leadName = new Map((leads ?? []).map((l) => [l.id, l.full_name as string]));
  const lenderMap = new Map((lenders ?? []).map((l) => [l.id, l.name as string]));
  const productMap = new Map((products ?? []).map((p) => [p.id, p as Row]));
  const userMap = new Map((appUsers ?? []).map((u) => [u.id, u as Row]));

  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Leads ─────────────────────────────────────────────────────────
  const leadRows = (leads ?? []).map((l) => ({
    "Lead ID": l.id,
    "Full Name": l.full_name,
    "Mobile (masked)": l.mobile_masked,
    Email: l.email ?? "",
    City: l.city ?? "",
    Status: l.status,
    Source: l.source,
    "Assigned To": l.assigned_to ? fmt(userMap.get(l.assigned_to)?.name) : "",
    "Created At": l.created_at,
    "Updated At": l.updated_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(leadRows.length ? leadRows : [{}]), "Leads");

  // ── Sheet 2: Profiles (wizard answers) ─────────────────────────────────────
  const profileRows = (profiles ?? []).map((p) => ({
    "Lead ID": p.lead_id,
    "Lead Name": leadName.get(p.lead_id) ?? "",
    "Loan Type": p.loan_type,
    ...flatJson(p.requirements, "req"),
    ...flatJson(p.profile, "profile"),
    ...flatJson(p.employment, "emp"),
    ...flatJson(p.financials, "fin"),
    ...flatJson(p.credit, "credit"),
    ...flatJson(p.banking, "bank"),
    ...flatJson(p.doc_readiness, "docs"),
    "Submitted At": p.created_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(profileRows.length ? profileRows : [{}]), "Profiles");

  // ── Sheet 3: Eligibility Results ───────────────────────────────────────────
  const eligRows = (eligibility ?? []).map((e) => ({
    "Result ID": e.id,
    "Lead ID": e.lead_id,
    "Lead Name": leadName.get(e.lead_id) ?? "",
    Score: e.score,
    "Approval Band": e.approval_band,
    "Approval % Low": e.approval_pct_low,
    "Approval % High": e.approval_pct_high,
    "DTI Ratio": e.dti,
    "Financial Health Score": e.financial_health_score,
    "Risk Score": e.risk_score,
    "Suggested Amount (₹)": e.suggested_amount,
    "Suggested EMI (₹)": e.suggested_emi,
    "Suggested Tenure (months)": e.suggested_tenure_months,
    "Positive Factors": fmt((e.factors as Row)?.helps),
    "Improvement Areas": fmt((e.factors as Row)?.improve),
    "Checked At": e.created_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(eligRows.length ? eligRows : [{}]), "Eligibility");

  // ── Sheet 4: Lender Offers ─────────────────────────────────────────────────
  const offerRows = (offers ?? []).map((o) => {
    const prod = productMap.get(o.lender_product_id);
    const lenderName = prod ? lenderMap.get(fmt(prod.lender_id)) ?? "" : "";
    return {
      "Offer ID": o.id,
      "Lead ID": o.lead_id,
      "Lead Name": leadName.get(o.lead_id) ?? "",
      Lender: lenderName,
      "Product Type": fmt(prod?.product_type),
      "Interest Rate (%)": o.interest_rate,
      "Min Rate (%)": fmt(prod?.min_interest),
      "Max Rate (%)": fmt(prod?.max_interest),
      "Processing Fee (₹)": o.processing_fee,
      "Approval Chance": o.approval_chance,
      "Expected Days": o.expected_days,
      Badges: fmt(o.badges),
      "Offer Created At": o.created_at,
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(offerRows.length ? offerRows : [{}]), "Lender Offers");

  // ── Sheet 5: CRM Activities ────────────────────────────────────────────────
  const activityRows = (activities ?? []).map((a) => {
    const user = a.created_by ? userMap.get(a.created_by) : null;
    return {
      "Activity ID": a.id,
      "Lead ID": a.lead_id,
      "Lead Name": leadName.get(a.lead_id) ?? "",
      Type: a.type,
      Body: a.body ?? "",
      "Created By": user ? fmt(user.name) : "",
      "Staff Role": user ? fmt(user.role) : "",
      "Created At": a.created_at,
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(activityRows.length ? activityRows : [{}]), "Activities");

  // ── Sheet 6: Documents ─────────────────────────────────────────────────────
  const docRows = (documents ?? []).map((d) => ({
    "Doc ID": d.id,
    "Lead ID": d.lead_id,
    "Lead Name": leadName.get(d.lead_id) ?? "",
    Kind: d.kind,
    "Storage Path": d.storage_path,
    "Size (bytes)": d.size_bytes,
    Status: d.status,
    "Uploaded At": d.uploaded_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(docRows.length ? docRows : [{}]), "Documents");

  // ── Sheet 7: Consents ──────────────────────────────────────────────────────
  const consentRows = (consents ?? []).map((c) => ({
    "Consent ID": c.id,
    "Lead ID": c.lead_id,
    "Lead Name": leadName.get(c.lead_id) ?? "",
    Purpose: c.purpose,
    "Policy Version": c.policy_version,
    Granted: c.granted ? "Yes" : "No",
    IP: c.ip ?? "",
    "User Agent": c.user_agent ?? "",
    "Consented At": c.created_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(consentRows.length ? consentRows : [{}]), "Consents");

  // ── Sheet 8: Staff / Users ─────────────────────────────────────────────────
  const userRows = (appUsers ?? []).map((u) => ({
    "User ID": u.id,
    Name: u.name,
    Role: u.role,
    "Clerk ID": u.clerk_id,
    "Lender ID": u.lender_id ?? "",
    "Created At": u.created_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(userRows.length ? userRows : [{}]), "Staff Users");

  // ── Sheet 9: Lenders ───────────────────────────────────────────────────────
  const lenderRows = (lenders ?? []).map((l) => ({
    "Lender ID": l.id,
    Name: l.name,
    Type: l.type,
    Active: l.active ? "Yes" : "No",
    "Created At": l.created_at,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(lenderRows.length ? lenderRows : [{}]), "Lenders");

  // ── Sheet 10: Lender Products ──────────────────────────────────────────────
  const productRows = (products ?? []).map((p) => ({
    "Product ID": p.id,
    Lender: lenderMap.get(p.lender_id) ?? "",
    "Product Type": p.product_type,
    "Min Amount (₹)": p.min_amount,
    "Max Amount (₹)": p.max_amount,
    "Min Interest (%)": p.min_interest,
    "Max Interest (%)": p.max_interest,
    "Processing Fee %": p.processing_fee_pct,
    "Min Credit Score": p.min_credit_score ?? "",
    "Min Income (₹)": p.min_income ?? "",
    "Max FOIR": p.max_foir ?? "",
    "Approval Days": p.typical_approval_days ?? "",
    Active: p.active ? "Yes" : "No",
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(productRows.length ? productRows : [{}]), "Lender Products");

  void lenderOffers; // placeholder slot from Promise.all — offers covers it

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  const date = new Date().toISOString().slice(0, 10);

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="loanpilot-data-${date}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
