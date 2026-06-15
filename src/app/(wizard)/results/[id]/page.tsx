import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Download, Landmark, ReceiptText, Wallet } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCoach } from "@/components/results/credit-coach";
import { DocumentUpload } from "@/components/results/document-upload";
import { LenderOfferCard } from "@/components/results/lender-offer-card";
import { ScoreGauge } from "@/components/results/score-gauge";
import { SubScoreBreakdown } from "@/components/results/sub-score-breakdown";
import { WhatsAppShareButton } from "@/components/results/whatsapp-share-button";
import { SITE } from "@/config/site";
import { formatCurrency } from "@/lib/format";
import { getEligibilityResult } from "@/lib/results/get-eligibility-result";

export const metadata: Metadata = {
  title: `Your Eligibility Results | ${SITE.name}`,
  description: "Your free, instant loan eligibility estimate and matched lender offers.",
};

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getEligibilityResult(id);

  if (!result) {
    notFound();
  }

  const firstName = result.fullName.split(" ")[0] ?? result.fullName;
  const t = await getTranslations("results");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-h2 text-foreground">{t("greeting", { name: firstName })}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subheading")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <ScoreGauge score={result.score} approvalBand={result.approvalBand} />
              <p className="mt-4 text-center text-sm text-muted-foreground">
                {t("approvalChance")}{" "}
                <span className="font-semibold text-foreground">
                  {result.approvalPctLow}% - {result.approvalPctHigh}%
                </span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-h4">{t("suggestedLoan")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Wallet className="size-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("suggestedAmount")}</p>
                  <p className="text-lg font-semibold text-foreground">
                    {formatCurrency(result.suggestedAmount)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <ReceiptText className="size-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("estimatedEmi")}</p>
                  <p className="text-lg font-semibold text-foreground">
                    {formatCurrency(result.suggestedEmi)} {t("perMonth")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <CalendarClock className="size-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("tenure")}</p>
                  <p className="text-lg font-semibold text-foreground">
                    {result.suggestedTenureMonths} {t("months")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Landmark className="size-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("indicativeRate")}</p>
                  <p className="text-lg font-semibold text-foreground">
                    {result.indicativeInterestRate}% p.a.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-h4">{t("scoreBreakdown")}</CardTitle>
            </CardHeader>
            <CardContent>
              <SubScoreBreakdown subScores={result.subScores} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <CreditCoach helps={result.helps} improve={result.improve} />

          <div>
            <h2 className="text-h4 mb-3 text-foreground">{t("lendersMatched")}</h2>
            {result.lenderMatches.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {result.lenderMatches.map((offer) => (
                  <LenderOfferCard key={offer.productId} offer={offer} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  {t("noLenders")}
                </CardContent>
              </Card>
            )}
          </div>

          <Card>
            <CardContent className="flex flex-col items-start justify-between gap-3 pt-6 sm:flex-row sm:items-center">
              <div>
                <p className="font-medium text-foreground">{t("nextStepTitle")}</p>
                <p className="text-sm text-muted-foreground">{t("nextStepBody")}</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  render={<a href={`/api/reports/${result.id}`} download />}
                >
                  <Download className="size-4" />
                  {t("downloadReport")}
                </Button>
                <WhatsAppShareButton resultId={result.id} />
                <Button render={<Link href={`/advisor?resultId=${result.id}`} />}>
                  Talk to the advisor
                </Button>
              </div>
            </CardContent>
          </Card>

          <DocumentUpload leadId={result.leadId} />
        </div>
      </div>
    </div>
  );
}
