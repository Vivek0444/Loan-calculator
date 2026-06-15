import "server-only";

import { DOCUMENT_KIND_LABELS, type DocumentKind } from "@/lib/documents/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DocumentStatus } from "@/lib/supabase/types";

const SIGNED_URL_TTL_SECONDS = 60 * 10;

export interface LeadDocument {
  id: string;
  kind: DocumentKind;
  kindLabel: string;
  status: DocumentStatus;
  sizeBytes: number;
  uploadedAt: string;
  downloadUrl: string | null;
}

function isDocumentKind(value: string): value is DocumentKind {
  return value in DOCUMENT_KIND_LABELS;
}

/**
 * Loads a lead's uploaded documents with short-lived signed download URLs,
 * for staff to review and verify in the CRM lead detail page.
 */
export async function getLeadDocuments(leadId: string): Promise<LeadDocument[]> {
  const admin = createAdminClient();

  const { data: rows } = await admin
    .from("documents")
    .select("id, kind, storage_path, size_bytes, status, uploaded_at")
    .eq("lead_id", leadId)
    .order("uploaded_at", { ascending: false });

  if (!rows || rows.length === 0) {
    return [];
  }

  const documents = await Promise.all(
    rows.map(async (row) => {
      const { data: signed } = await admin.storage
        .from("documents")
        .createSignedUrl(row.storage_path, SIGNED_URL_TTL_SECONDS);

      const kind = isDocumentKind(row.kind) ? row.kind : "other";

      return {
        id: row.id,
        kind,
        kindLabel: DOCUMENT_KIND_LABELS[kind],
        status: row.status,
        sizeBytes: row.size_bytes,
        uploadedAt: row.uploaded_at,
        downloadUrl: signed?.signedUrl ?? null,
      } satisfies LeadDocument;
    }),
  );

  return documents;
}
