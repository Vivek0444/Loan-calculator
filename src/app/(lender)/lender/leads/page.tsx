import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SITE } from "@/config/site";
import { getStaffSession } from "@/lib/auth/session";
import { formatCurrency, formatLabel } from "@/lib/format";
import { getLenderLeads } from "@/lib/lender-portal/leads";

export const metadata: Metadata = {
  title: `Matched Leads | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  new: "secondary",
  contacted: "outline",
  interested: "outline",
  applied: "default",
  approved: "default",
  disbursed: "default",
  rejected: "destructive",
};

const CHANCE_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  High: "default",
  Medium: "secondary",
  Low: "outline",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function LenderLeadsPage() {
  const session = await getStaffSession();
  if (!session?.lenderId) {
    redirect("/sign-in");
  }

  const leads = await getLenderLeads(session.lenderId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h2 text-foreground">Matched leads</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {leads.length} {leads.length === 1 ? "lead" : "leads"} matched to your products.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {leads.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No leads have matched your products yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">City</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 pr-4 font-medium">Score</th>
                    <th className="py-2 pr-4 font-medium">Your offer</th>
                    <th className="py-2 pr-4 font-medium">Approval chance</th>
                    <th className="py-2 pr-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-secondary/50">
                      <td className="py-2.5 pr-4">
                        <Link href={`/lender/leads/${lead.id}`} className="font-medium text-foreground hover:underline">
                          {lead.fullName}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{lead.city ?? "-"}</td>
                      <td className="py-2.5 pr-4">
                        <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
                          {formatLabel(lead.status)}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-4">
                        {lead.score !== null ? (
                          <span className="font-medium text-foreground">{lead.score}/100</span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {lead.offers.map((offer) => (
                          <div key={offer.id}>
                            {formatLabel(offer.productType)} · {offer.interestRate}% ·{" "}
                            {formatCurrency(offer.processingFee)} fee
                          </div>
                        ))}
                      </td>
                      <td className="py-2.5 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {lead.offers.map((offer) => (
                            <Badge key={offer.id} variant={CHANCE_VARIANT[offer.approvalChance] ?? "outline"}>
                              {offer.approvalChance}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{formatDate(lead.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
