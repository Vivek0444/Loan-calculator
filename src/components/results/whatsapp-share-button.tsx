"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { sendResultSummaryWhatsAppAction } from "@/app/actions/whatsapp-actions";
import { Button } from "@/components/ui/button";

export function WhatsAppShareButton({ resultId }: { resultId: string }) {
  const t = useTranslations("results");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await sendResultSummaryWhatsAppAction(resultId);
      if (result.success) {
        setSent(true);
      } else {
        setError(result.error ?? "Could not send WhatsApp message");
      }
    });
  }

  if (sent) {
    return (
      <Button variant="outline" disabled>
        <CheckCircle2 className="size-4 text-success" />
        {t("whatsappSent")}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <Button variant="outline" onClick={handleClick} disabled={isPending}>
        <MessageCircle className="size-4" />
        {t("sendWhatsapp")}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
