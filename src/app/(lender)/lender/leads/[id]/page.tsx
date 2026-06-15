import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LenderNotesPanel } from "@/components/lender/lender-notes-panel";
import { SITE } from "@/config/site";
import { getStaffSession } from "@/lib/auth/session";
import { formatCurrency, formatKey, formatLabel } from "@/lib/format";
import { getLenderLeadDetail } from "@/lib/lender-portal/leads";

export const metadata: Metadata = {
  title: `Lead Details | ${SITE.name}`,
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

function ProfileSection({ title, data }: { title: string; data: Record<string, unknown> }) {
  const entries = Object.entries(data);
  if (entries.length === 0) {
    return null;
  }
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-foreground">{title}</h3>
      <dl className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {entries.map(([key, value]) => (
          <div key={key} className="flex justify-between gap-2 text-sm">
            <dt className="text-muted-foreground">{formatKey(key)}</dt>
            <dd className="text-right font-medium text-foreground">{formatLabel(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default async function LenderLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getStaffSession();
  if (!session || session.role !== "lender" || !session.lenderId) {
    redirect("/sign-in");
  }

  const lead = await getLenderLeadDetail(session.lenderId, id, session.appUserId);

  if (!lead) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/lender/leads" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />
          Back to matched leads
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-h2 text-foreground">{lead.fullName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {lead.mobileMasked}
              {lead.city ? ` · ${lead.city}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
              {formatLabel(lead.status)}
            </Badge>
            <span className="text-xs text-muted-foreground">Created {formatDate(lead.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-h4">Eligibility summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-muted-foreground">Score</p>
                  <p className="text-lg font-semibold text-foreground">
                    {lead.score !== null ? `${lead.score}/100` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Approval band</p>
                  <p className="text-lg font-semibold text-foreground">{lead.approvalBand ?? "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Suggested amount</p>
                  <p className="text-lg font-semibold text-foreground">
                    {lead.suggestedAmount !== null ? formatCurrency(lead.suggestedAmount) : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">DTI</p>
                  <p className="text-lg font-semibold text-foreground">
                    {lead.dti !== null ? `${lead.dti}%` : "-"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {lead.profile ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-h4">Borrower profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <ProfileSection title="Loan needs" data={lead.profile.requirements} />
                <ProfileSection title="Employment" data={lead.profile.employment} />
                <ProfileSection title="Income & expenses" data={lead.profile.financials} />
                <ProfileSection title="Credit profile" data={lead.profile.credit} />
                <ProfileSection title="Banking" data={lead.profile.banking} />
              </CardContent>
            </Card>
          ) : null}

          <LenderNotesPanel leadId={lead.id} notes={lead.notes} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-h4">Your offers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lead.offers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No offers matched for this lead.</p>
              ) : (
                lead.offers.map((offer) => (
                  <div key={offer.id} className="space-y-2 rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-foreground">{formatLabel(offer.productType)}</p>
                      <Badge variant={CHANCE_VARIANT[offer.approvalChance] ?? "outline"}>
                        {offer.approvalChance} chance
                      </Badge>
                    </div>
                    <dl className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Interest rate</dt>
                        <dd className="font-medium text-foreground">{offer.interestRate}%</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Processing fee</dt>
                        <dd className="font-medium text-foreground">{formatCurrency(offer.processingFee)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Expected turnaround</dt>
                        <dd className="font-medium text-foreground">{offer.expectedDays} days</dd>
                      </div>
                    </dl>
                    {offer.badges.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {offer.badges.map((badge) => (
                          <Badge key={badge} variant="secondary">
                            {badge}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
