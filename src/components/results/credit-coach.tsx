import { CheckCircle2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CreditCoach({ helps, improve }: { helps: string[]; improve: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-h4">
          <TrendingUp className="size-5 text-primary" />
          Your Credit Health Coach
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-success">What&apos;s helping you</h3>
          <ul className="space-y-2">
            {helps.map((line) => (
              <li key={line} className="flex gap-2 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        {improve.length > 0 ? (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-warning">What you can improve</h3>
            <ul className="space-y-2">
              {improve.map((line) => (
                <li key={line} className="flex gap-2 text-sm text-foreground">
                  <TrendingUp className="mt-0.5 size-4 shrink-0 text-warning" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="text-xs text-muted-foreground">
          This is an indicative, rules-based assessment - not a credit decision. Your actual
          eligibility, rate and approval are determined by the lender after their own
          verification.
        </p>
      </CardContent>
    </Card>
  );
}
