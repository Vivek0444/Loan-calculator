import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth/session";
import { LEAD_STATUSES } from "@/lib/dashboard/constants";
import { getLeadsList } from "@/lib/dashboard/leads";
import type { LeadStatus } from "@/lib/supabase/types";

const CSV_HEADERS = [
  "Name",
  "Mobile",
  "Email",
  "City",
  "Status",
  "Source",
  "Latest Score",
  "Approval Band",
  "Created At",
];

function escapeCsvField(value: string): string {
  if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session || session.role === "lender") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status") ?? undefined;
  const status = LEAD_STATUSES.includes(statusParam as LeadStatus)
    ? (statusParam as LeadStatus)
    : undefined;
  const query = searchParams.get("q") ?? undefined;

  const leads = await getLeadsList({ status, query });

  const rows = leads.map((lead) =>
    [
      lead.fullName,
      lead.mobileMasked,
      lead.email ?? "",
      lead.city ?? "",
      lead.status,
      lead.source,
      lead.latestScore !== null ? String(lead.latestScore) : "",
      lead.latestApprovalBand ?? "",
      lead.createdAt,
    ]
      .map(escapeCsvField)
      .join(","),
  );

  const csv = [CSV_HEADERS.join(","), ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-export-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
