import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadActivityPanel } from "@/components/dashboard/lead-activity-panel";
import { LeadDocumentsPanel } from "@/components/dashboard/lead-documents-panel";
import { LeadRemindersPanel } from "@/components/dashboard/lead-reminders-panel";
import { LeadStatusCard } from "@/components/dashboard/lead-status-card";
import { SITE } from "@/config/site";
import { formatCurrency, formatKey, formatLabel } from "@/lib/format";
import { getLeadDetail, getStaffOptions } from "@/lib/dashboard/lead-detail";
import { getLeadDocuments } from "@/lib/documents/list";

export const metadata: Metadata = {
  title: `Lead Details | ${SITE.name}`,
  robots: { index: false, follow: false },
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  new: "secondary",
  contacted: "outline",
  interested: "outline",
  applied: "default",
  approved: "default",
  disbursed: "default",
  rejected: "destructive",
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

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [lead, staff, documents] = await Promise.all([
    getLeadDetail(id),
    getStaffOptions(),
    getLeadDocuments(id),
  ]);

  if (!lead) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/leads" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />
          Back to leads
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-h2 text-foreground">{lead.fullName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {lead.mobileMasked}
              {lead.email ? ` · ${lead.email}` : ""}
              {lead.city ? ` · ${lead.city}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
              {lead.status}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Created {formatDate(lead.createdAt)} · Source: {lead.source}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {lead.latestResult ? (
            <Card>
              <CardHeader className="flex items-center justify-between">
                <CardTitle className="text-h4">Latest eligibility result</CardTitle>
                <Link
                  href={`/results/${lead.latestResult.id}`}
                  target="_blank"
                  className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  View full results
                  <ExternalLink className="size-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Score</p>
                    <p className="text-lg font-semibold text-foreground">{lead.latestResult.score}/100</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Approval band</p>
                    <p className="text-lg font-semibold text-foreground">
                      {lead.latestResult.approvalBand} ({lead.latestResult.approvalPctLow}-
                      {lead.latestResult.approvalPctHigh}%)
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Suggested amount</p>
                    <p className="text-lg font-semibold text-foreground">
                      {formatCurrency(lead.latestResult.suggestedAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Suggested EMI</p>
                    <p className="text-lg font-semibold text-foreground">
                      {formatCurrency(lead.latestResult.suggestedEmi)} / mo
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                This lead hasn&apos;t completed the eligibility check yet.
              </CardContent>
            </Card>
          )}

          {lead.profile ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-h4">Application details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <ProfileSection title="Loan needs" data={lead.profile.requirements} />
                <ProfileSection title="About them" data={lead.profile.profile} />
                <ProfileSection title="Employment" data={lead.profile.employment} />
                <ProfileSection title="Income & expenses" data={lead.profile.financials} />
                <ProfileSection title="Credit profile" data={lead.profile.credit} />
                <ProfileSection title="Banking" data={lead.profile.banking} />
                <ProfileSection title="Documents" data={lead.profile.docReadiness} />
              </CardContent>
            </Card>
          ) : null}

          <LeadDocumentsPanel leadId={lead.id} documents={documents} />

          <LeadActivityPanel leadId={lead.id} activities={lead.activities} />
        </div>

        <div className="space-y-6">
          <LeadStatusCard
            leadId={lead.id}
            status={lead.status}
            assignedTo={lead.assignedTo}
            staff={staff}
          />
          <LeadRemindersPanel leadId={lead.id} reminders={lead.reminders} />
        </div>
      </div>
    </div>
  );
}
