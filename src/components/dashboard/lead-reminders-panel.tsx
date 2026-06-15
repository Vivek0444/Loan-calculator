"use client";

import { useState } from "react";
import { addReminderAction, toggleReminderAction } from "@/app/actions/crm-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { LeadReminder } from "@/lib/dashboard/lead-detail";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function LeadRemindersPanel({
  leadId,
  reminders,
}: {
  leadId: string;
  reminders: LeadReminder[];
}) {
  const [items, setItems] = useState(reminders);
  const [dueAt, setDueAt] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!dueAt) {
      setError("Pick a date and time");
      return;
    }
    setSubmitting(true);
    setError(null);

    const result = await addReminderAction({ leadId, dueAt, note });

    setSubmitting(false);
    if (!result.success) {
      setError(result.error ?? "Could not save reminder");
      return;
    }

    setItems(
      [
        ...items,
        {
          id: crypto.randomUUID(),
          dueAt: new Date(dueAt).toISOString(),
          note: note || null,
          done: false,
        },
      ].sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    );
    setDueAt("");
    setNote("");
  };

  const onToggle = async (reminder: LeadReminder, done: boolean) => {
    setItems(items.map((item) => (item.id === reminder.id ? { ...item, done } : item)));
    await toggleReminderAction({ reminderId: reminder.id, leadId, done });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">Reminders</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-2" onSubmit={onSubmit}>
          <Input
            type="datetime-local"
            value={dueAt}
            onChange={(event) => setDueAt(event.target.value)}
            required
          />
          <Input
            placeholder="Note (optional)"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Saving..." : "Add reminder"}
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reminders set.</p>
        ) : (
          <ul className="space-y-2">
            {items.map((reminder) => (
              <li key={reminder.id} className="flex items-start gap-2.5 rounded-lg border border-border p-3">
                <Checkbox
                  checked={reminder.done}
                  onCheckedChange={(checked) => onToggle(reminder, checked === true)}
                  className="mt-0.5"
                />
                <div className={reminder.done ? "opacity-60" : ""}>
                  <p className={`text-sm font-medium text-foreground ${reminder.done ? "line-through" : ""}`}>
                    {formatDateTime(reminder.dueAt)}
                  </p>
                  {reminder.note ? <p className="text-xs text-muted-foreground">{reminder.note}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
