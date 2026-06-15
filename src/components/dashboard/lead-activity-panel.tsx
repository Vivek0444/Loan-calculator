"use client";

import { useState } from "react";
import { addActivityAction } from "@/app/actions/crm-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { LeadActivity } from "@/lib/dashboard/lead-detail";
import type { ActivityType } from "@/lib/supabase/types";

const ACTIVITY_TYPES: Array<{ value: ActivityType; label: string }> = [
  { value: "note", label: "Note" },
  { value: "call", label: "Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
];

const TYPE_BADGE_VARIANT: Record<ActivityType, "default" | "secondary" | "outline"> = {
  note: "secondary",
  call: "outline",
  whatsapp: "outline",
  email: "outline",
  status_change: "default",
};

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

const SELECT_CLASS =
  "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function LeadActivityPanel({
  leadId,
  activities,
}: {
  leadId: string;
  activities: LeadActivity[];
}) {
  const [type, setType] = useState<ActivityType>("note");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState(activities);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await addActivityAction({ leadId, type, body });

    setSubmitting(false);
    if (!result.success) {
      setError(result.error ?? "Could not save activity");
      return;
    }

    setItems([
      { id: crypto.randomUUID(), type, body, createdBy: null, createdAt: new Date().toISOString() },
      ...items,
    ]);
    setBody("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">Activity timeline</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-2" onSubmit={onSubmit}>
          <div className="flex gap-2">
            <select
              className={SELECT_CLASS}
              value={type}
              onChange={(event) => setType(event.target.value as ActivityType)}
            >
              {ACTIVITY_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <Textarea
            placeholder="Add a note about this lead..."
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Saving..." : "Add activity"}
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((activity) => (
              <li key={activity.id} className="rounded-lg border border-border p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <Badge variant={TYPE_BADGE_VARIANT[activity.type]} className="capitalize">
                    {activity.type.replace("_", " ")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(activity.createdAt)}
                  </span>
                </div>
                {activity.body ? <p className="text-sm text-foreground">{activity.body}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
