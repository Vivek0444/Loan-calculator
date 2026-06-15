"use client";

import { useState } from "react";
import { addLenderNoteAction } from "@/app/actions/lender-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { LenderNote } from "@/lib/lender-portal/leads";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function LenderNotesPanel({ leadId, notes }: { leadId: string; notes: LenderNote[] }) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState(notes);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await addLenderNoteAction({ leadId, body });

    setSubmitting(false);
    if (!result.success) {
      setError(result.error ?? "Could not save note");
      return;
    }

    setItems([{ id: crypto.randomUUID(), body, createdAt: new Date().toISOString() }, ...items]);
    setBody("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">Your notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Private notes visible only to your lender account - not shared with the borrower or other lenders.
        </p>
        <form className="space-y-2" onSubmit={onSubmit}>
          <Textarea
            placeholder="Add an internal underwriting note..."
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Saving..." : "Add note"}
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((note) => (
              <li key={note.id} className="rounded-lg border border-border p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">{formatDateTime(note.createdAt)}</span>
                </div>
                <p className="text-sm text-foreground">{note.body}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
