import Link from "next/link";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SITE } from "@/config/site";
import { LEAD_STATUSES } from "@/lib/dashboard/constants";
import { getLeadsList } from "@/lib/dashboard/leads";
import type { LeadStatus } from "@/lib/supabase/types";

export const metadata: Metadata = {
  title: `Leads | ${SITE.name}`,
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

const SELECT_CLASS =
  "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const INPUT_CLASS =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const validStatus = LEAD_STATUSES.includes(status as LeadStatus) ? (status as LeadStatus) : undefined;

  const leads = await getLeadsList({ status: validStatus, query: q });

  const exportParams = new URLSearchParams();
  if (validStatus) exportParams.set("status", validStatus);
  if (q) exportParams.set("q", q);
  const exportHref = `/api/dashboard/leads/export${exportParams.size > 0 ? `?${exportParams.toString()}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h2 text-foreground">Leads</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {leads.length} {leads.length === 1 ? "lead" : "leads"}
            {validStatus ? ` with status "${validStatus}"` : ""}
          </p>
        </div>
        <Button variant="outline" render={<a href={exportHref} />}>
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form method="get" className="mb-4 flex flex-wrap gap-3">
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Search by name or email"
              className={`${INPUT_CLASS} max-w-xs`}
            />
            <select name="status" defaultValue={validStatus ?? ""} className={SELECT_CLASS}>
              <option value="">All statuses</option>
              {LEAD_STATUSES.map((option) => (
                <option key={option} value={option} className="capitalize">
                  {option}
                </option>
              ))}
            </select>
            <Button type="submit" variant="secondary" size="sm">
              Filter
            </Button>
            {(q || validStatus) && (
              <Button type="button" variant="ghost" size="sm" render={<Link href="/dashboard/leads" />}>
                Clear
              </Button>
            )}
          </form>

          {leads.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No leads match these filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Contact</th>
                    <th className="py-2 pr-4 font-medium">City</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 pr-4 font-medium">Score</th>
                    <th className="py-2 pr-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-secondary/50">
                      <td className="py-2.5 pr-4">
                        <Link href={`/dashboard/leads/${lead.id}`} className="font-medium text-foreground hover:underline">
                          {lead.fullName}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        <div>{lead.mobileMasked}</div>
                        {lead.email ? <div className="text-xs">{lead.email}</div> : null}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{lead.city ?? "-"}</td>
                      <td className="py-2.5 pr-4">
                        <Badge variant={STATUS_VARIANT[lead.status] ?? "secondary"} className="capitalize">
                          {lead.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-4">
                        {lead.latestScore !== null ? (
                          <span className="font-medium text-foreground">
                            {lead.latestScore} ({lead.latestApprovalBand})
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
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
