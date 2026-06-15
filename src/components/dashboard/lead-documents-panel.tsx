"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { setDocumentStatusAction } from "@/app/actions/document-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LeadDocument } from "@/lib/documents/list";
import type { DocumentStatus } from "@/lib/supabase/types";

const STATUS_VARIANT: Record<DocumentStatus, "default" | "secondary" | "outline" | "destructive"> = {
  pending: "secondary",
  verified: "default",
  rejected: "destructive",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function LeadDocumentsPanel({
  leadId,
  documents,
}: {
  leadId: string;
  documents: LeadDocument[];
}) {
  const [items, setItems] = useState(documents);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function setStatus(documentId: string, status: DocumentStatus) {
    setPendingId(documentId);
    const result = await setDocumentStatusAction({ documentId, leadId, status });
    setPendingId(null);
    if (result.success) {
      setItems((prev) => prev.map((doc) => (doc.id === documentId ? { ...doc, status } : doc)));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">Documents</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
        ) : (
          <ul className="space-y-2">
            {items.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{doc.kindLabel}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatSize(doc.sizeBytes)} · Uploaded {formatDateTime(doc.uploadedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_VARIANT[doc.status]} className="capitalize">
                    {doc.status}
                  </Badge>
                  {doc.downloadUrl ? (
                    <Button
                      variant="outline"
                      size="sm"
                      render={<a href={doc.downloadUrl} target="_blank" rel="noopener noreferrer" />}
                    >
                      <Download className="size-3.5" />
                      View
                    </Button>
                  ) : null}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pendingId === doc.id || doc.status === "verified"}
                    onClick={() => setStatus(doc.id, "verified")}
                  >
                    Verify
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pendingId === doc.id || doc.status === "rejected"}
                    onClick={() => setStatus(doc.id, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
