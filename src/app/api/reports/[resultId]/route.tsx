import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { LoanHealthReport } from "@/lib/pdf/loan-health-report";
import { getEligibilityResult } from "@/lib/results/get-eligibility-result";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resultId: string }> },
) {
  const { resultId } = await params;
  const result = await getEligibilityResult(resultId);

  if (!result) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 });
  }

  const buffer = await renderToBuffer(<LoanHealthReport result={result} />);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="loan-health-report-${result.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
