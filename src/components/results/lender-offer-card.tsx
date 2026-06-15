import { Building2, Clock, Landmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { LenderMatch } from "@/lib/engine/lender-matching";

const APPROVAL_BADGE_VARIANT: Record<LenderMatch["approvalChance"], "default" | "secondary" | "outline"> = {
  High: "default",
  Medium: "secondary",
  Low: "outline",
};

export function LenderOfferCard({ offer }: { offer: LenderMatch }) {
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              {offer.lenderType === "bank" ? (
                <Landmark className="size-5 text-primary" />
              ) : (
                <Building2 className="size-5 text-primary" />
              )}
            </div>
            <div>
              <p className="font-semibold text-foreground">{offer.lenderName}</p>
              <p className="text-xs text-muted-foreground">
                {offer.lenderType === "bank" ? "Bank" : "NBFC"}
              </p>
            </div>
          </div>
          <Badge variant={APPROVAL_BADGE_VARIANT[offer.approvalChance]}>
            {offer.approvalChance} approval chance
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-lg bg-secondary/50 p-3 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Interest rate</p>
            <p className="font-semibold text-foreground">
              {offer.interestRateLow}% - {offer.interestRateHigh}%
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Processing fee</p>
            <p className="font-semibold text-foreground">{offer.processingFeePct}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Eligible up to</p>
            <p className="font-semibold text-foreground">
              ₹{offer.maxEligibleAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" />
          Typical approval in {offer.expectedDays} {offer.expectedDays === 1 ? "day" : "days"}
        </div>

        {offer.badges.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {offer.badges.map((badge) => (
              <Badge key={badge} variant="outline">
                {badge}
              </Badge>
            ))}
          </div>
        ) : null}

        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">Documents you&apos;ll need</p>
          <ul className="flex flex-wrap gap-1.5">
            {offer.requiredDocs.map((doc) => (
              <li key={doc} className="rounded-md bg-secondary px-2 py-1 text-xs text-foreground">
                {doc}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
