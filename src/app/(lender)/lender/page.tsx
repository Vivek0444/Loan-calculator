import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, Gauge, ThumbsUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE } from "@/config/site";
import { formatCurrency, formatLabel } from "@/lib/format";
import { getStaffSession } from "@/lib/auth/session";
import { getLenderLeads, getLenderStats } from "@/lib/lender-portal/leads";

export const metadata: Metadata = {
  title: `Lender Portal | ${SITE.name}`,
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

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function LenderOverviewPage() {
  const session = await getStaffSession();
  if (!session?.lenderId) {
    redirect("/sign-in");
  }

  const [stats, leads] = await Promise.all([
    getLenderStats(session.lenderId),
    getLenderLeads(session.lenderId),
  ]);

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h2 text-foreground">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Borrowers matched to your products, scoped to your lender account.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <Users className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Matched leads</p>
              <p className="text-2xl font-semibold text-foreground">{stats.totalLeads}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <ThumbsUp className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">High approval chance</p>
              <p className="text-2xl font-semibold text-foreground">{stats.highChance}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <Gauge className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Medium / Low chance</p>
              <p className="text-2xl font-semibold text-foreground">
                {stats.mediumChance} / {stats.lowChance}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-h4">Leads by status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <div key={status} className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground capitalize">{status}</p>
                <p className="text-xl font-semibold text-foreground">{count}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-h4">Recent matched leads</CardTitle>
          <Link href="/lender/leads" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {recentLeads.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No leads have matched your products yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/lender/leads/${lead.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm transition-colors hover:bg-secondary/50"
                >
                  <div>
                    <p className="font-medium text-foreground">{lead.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {lead.city ?? "—"}
                      {lead.suggestedAmount ? ` · ${formatCurrency(lead.suggestedAmount)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {lead.approvalBand ? (
                      <Badge variant="outline">{lead.approvalBand} chance</Badge>
                    ) : null}
                    <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
                      {formatLabel(lead.status)}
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
