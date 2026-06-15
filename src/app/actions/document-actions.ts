"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth/session";
import {
  DOCUMENT_ACCEPTED_TYPES,
  DOCUMENT_KINDS,
  DOCUMENT_MAX_SIZE_BYTES,
} from "@/lib/documents/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DocumentStatus } from "@/lib/supabase/types";

export interface DocumentActionResult {
  success: boolean;
  error?: string;
}

const uploadSchema = z.object({
  leadId: z.string().uuid(),
  kind: z.enum(DOCUMENT_KINDS),
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0, "Choose a file to upload")
    .refine((file) => file.size <= DOCUMENT_MAX_SIZE_BYTES, "File must be 5MB or smaller")
    .refine(
      (file) => DOCUMENT_ACCEPTED_TYPES.includes(file.type),
      "Only PDF, JPG, PNG or WEBP files are accepted",
    ),
});

/**
 * Borrower-facing action used on the results page to upload a KYC/income
 * document. Stores the file in the private "documents" Supabase Storage
 * bucket at `{leadId}/{uuid}-{filename}` and records metadata in the
 * `documents` table, using the service role key (the borrower has no
 * Supabase session).
 */
export async function uploadDocumentAction(formData: FormData): Promise<DocumentActionResult> {
  const parsed = uploadSchema.safeParse({
    leadId: formData.get("leadId"),
    kind: formData.get("kind"),
    file: formData.get("file"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid upload" };
  }

  const { leadId, kind, file } = parsed.data;
  const storagePath = `${leadId}/${randomUUID()}-${file.name}`;

  const admin = createAdminClient();

  const { error: uploadError } = await admin.storage
    .from("documents")
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { success: false, error: "Could not upload the file. Please try again." };
  }

  const { error: insertError } = await admin.from("documents").insert({
    lead_id: leadId,
    kind,
    storage_path: storagePath,
    size_bytes: file.size,
    status: "pending",
  });

  if (insertError) {
    await admin.storage.from("documents").remove([storagePath]);
    return { success: false, error: "Could not save the document. Please try again." };
  }

  await admin.from("activities").insert({
    lead_id: leadId,
    type: "note",
    body: `Borrower uploaded a document (${kind.replace(/_/g, " ")})`,
    created_by: null,
  });

  revalidatePath(`/dashboard/leads/${leadId}`);

  return { success: true };
}

const verifySchema = z.object({
  documentId: z.string().uuid(),
  leadId: z.string().uuid(),
  status: z.enum(["pending", "verified", "rejected"]),
});

/**
 * Staff-facing action to mark an uploaded document as verified or rejected
 * from the CRM lead detail page.
 */
export async function setDocumentStatusAction(input: {
  documentId: string;
  leadId: string;
  status: DocumentStatus;
}): Promise<DocumentActionResult> {
  const session = await getStaffSession();
  if (!session || session.role === "lender") {
    return { success: false, error: "You must be signed in as staff to do this." };
  }

  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("documents")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.documentId);

  if (error) {
    return { success: false, error: "Could not update document status" };
  }

  await admin.from("activities").insert({
    lead_id: parsed.data.leadId,
    type: "note",
    body: `Document marked as "${parsed.data.status}"`,
    created_by: session.appUserId,
  });

  revalidatePath(`/dashboard/leads/${parsed.data.leadId}`);

  return { success: true };
}
