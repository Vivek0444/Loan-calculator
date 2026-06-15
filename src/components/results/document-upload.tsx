"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { uploadDocumentAction } from "@/app/actions/document-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_KIND_LABELS, DOCUMENT_KINDS, type DocumentKind } from "@/lib/documents/constants";

export function DocumentUpload({ leadId }: { leadId: string }) {
  const t = useTranslations("results");
  const [kind, setKind] = useState<DocumentKind>("pan_card");
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<DocumentKind[]>([]);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("leadId", leadId);
    formData.set("kind", kind);

    startTransition(async () => {
      const result = await uploadDocumentAction(formData);
      if (result.success) {
        setUploaded((prev) => (prev.includes(kind) ? prev : [...prev, kind]));
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        setError(result.error ?? "Could not upload the file");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h4">{t("documentsTitle")}</CardTitle>
        <p className="text-sm text-muted-foreground">{t("documentsSubtitle")}</p>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Select value={kind} onValueChange={(value) => value && setKind(value as DocumentKind)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_KINDS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {DOCUMENT_KIND_LABELS[option]}
                    {uploaded.includes(option) ? " ✓" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Input
              ref={fileInputRef}
              type="file"
              name="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              required
            />
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileUp className="size-4" />
            )}
            Upload
          </Button>
        </form>

        {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}

        {uploaded.length > 0 ? (
          <ul className="mt-3 space-y-1">
            {uploaded.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="size-4" />
                {DOCUMENT_KIND_LABELS[item]} uploaded
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
