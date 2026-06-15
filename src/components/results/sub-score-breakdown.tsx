import { Progress } from "@/components/ui/progress";
import type { EligibilityFactor } from "@/lib/engine/types";

export function SubScoreBreakdown({ subScores }: { subScores: EligibilityFactor[] }) {
  return (
    <div className="space-y-4">
      {subScores.map((factor) => (
        <div key={factor.key}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">{factor.label}</span>
            <span className="text-muted-foreground">{Math.round(factor.weight * 100)}% weight</span>
          </div>
          <Progress value={factor.score} />
        </div>
      ))}
    </div>
  );
}
