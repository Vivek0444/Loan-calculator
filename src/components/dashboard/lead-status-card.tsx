"use client";

import { useState } from "react";
import { assignLeadAction, updateLeadStatusAction } from "@/app/actions/crm-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { LEAD_STATUSES } from "@/lib/dashboard/constants";
import type { StaffOption } from "@/lib/dashboard/lead-detail";
import type { LeadStatus } from "@/lib/supabase/types";

const SELECT_CLASS =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm capitalize outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function LeadStatusCard({
  leadId,
  status,
  assignedTo,
  staff,
}: {
  leadId: string;
  status: LeadStatus;
  assignedTo: string | null;
  staff: StaffOption[];
}) {
  const [currentStatus, setCurrentStatus] = useState<LeadStatus>(status);
  const [currentAssignee, setCurrentAssignee] = useState<string>(assignedTo ?? "");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingAssignee, setSavingAssignee] = useState(false);

  const onStatusSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingStatus(true);
    await updateLeadStatusAction({ leadId, status: currentStatus });
    setSavingStatus(false);
  };

  const onAssigneeSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingAssignee(true);
    await assignLeadAction({ leadId, assignedTo: currentAssignee || null });
    setSavingAssignee(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">Lead management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-1.5" onSubmit={onStatusSubmit}>
          <Label htmlFor="lead-status">Status</Label>
          <div className="flex gap-2">
            <select
              id="lead-status"
              className={SELECT_CLASS}
              value={currentStatus}
              onChange={(event) => setCurrentStatus(event.target.value as LeadStatus)}
            >
              {LEAD_STATUSES.map((option) => (
                <option key={option} value={option} className="capitalize">
                  {option}
                </option>
              ))}
            </select>
            <Button type="submit" size="sm" variant="secondary" disabled={savingStatus}>
              Save
            </Button>
          </div>
        </form>

        <form className="space-y-1.5" onSubmit={onAssigneeSubmit}>
          <Label htmlFor="lead-assignee">Assigned to</Label>
          <div className="flex gap-2">
            <select
              id="lead-assignee"
              className={SELECT_CLASS}
              value={currentAssignee}
              onChange={(event) => setCurrentAssignee(event.target.value)}
            >
              <option value="">Unassigned</option>
              {staff.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} ({person.role})
                </option>
              ))}
            </select>
            <Button type="submit" size="sm" variant="secondary" disabled={savingAssignee}>
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
