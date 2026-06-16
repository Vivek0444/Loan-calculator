import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Gauge, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadStatusChart } from "@/components/dashboard/lead-status-chart";
import { ExcelExportButton } from "@/components/dashboard/excel-export-button";
import { SITE } from "@/config/site";
import { getDashboardAnalytics } from "@/lib/dashboard/analytics";
import { getStaffSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: `Dashboard | ${SITE.name}`,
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

export default async function DashboardOverviewPage() {
  const [analytics, session] = await Promise.all([
    getDashboardAnalytics(),
    getStaffSession(),
  ]);
  const conversionRate =
    analytics.totalLeads > 0
      ? Math.round((analytics.leadsWithEligibility / analytics.totalLeads) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-h2 text-foreground">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A snapshot of leads, eligibility checks and approval bands.
          </p>
        </div>
        {session?.role === "admin" && <ExcelExportButton />}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <Users className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total leads</p>
              <p className="text-2xl font-semibold text-foreground">{analytics.totalLeads}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <Gauge className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg. eligibility score</p>
              <p className="text-2xl font-semibold text-foreground">{analytics.averageScore}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <TrendingUp className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Eligibility completion</p>
              <p className="text-2xl font-semibold text-foreground">{conversionRate}%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-h4">Leads by status</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadStatusChart statusCounts={analytics.statusCounts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-h4">Approval bands</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(["High", "Medium", "Low"] as const).map((band) => (
              <div key={band} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{band}</span>
                <span className="font-semibold text-foreground">
                  {analytics.approvalBandCounts[band]}
                </span>
              </div>
            ))}
            {analytics.leadsWithEligibility === 0 ? (
              <p className="text-xs text-muted-foreground">
                No eligibility checks completed yet.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-h4">Recent leads</CardTitle>
          <Link href="/dashboard/leads" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {analytics.recentLeads.length === 0 ? (
            <p className="text-sm text-muted-foreground">No leads yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {analytics.recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/dashboard/leads/${lead.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm transition-colors hover:bg-secondary/50"
                >
                  <div>
                    <p className="font-medium text-foreground">{lead.fullName}</p>
                    <p className="text-xs text-muted-foreground">{lead.mobileMasked}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
                      {lead.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(lead.createdAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
