"use client";

import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";
import type { ApprovalBand } from "@/lib/engine/types";

const BAND_COLORS: Record<ApprovalBand, string> = {
  High: "var(--color-success)",
  Medium: "var(--color-warning)",
  Low: "var(--color-destructive)",
};

const BAND_LABELS: Record<ApprovalBand, string> = {
  High: "High approval chance",
  Medium: "Medium approval chance",
  Low: "Low approval chance",
};

export function ScoreGauge({ score, approvalBand }: { score: number; approvalBand: ApprovalBand }) {
  const data = [{ value: score, fill: BAND_COLORS[approvalBand] }];

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-44">
        <RadialBarChart
          width={176}
          height={176}
          cx="50%"
          cy="50%"
          innerRadius="72%"
          outerRadius="100%"
          barSize={14}
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar background={{ fill: "var(--color-secondary)" }} dataKey="value" cornerRadius={8} />
        </RadialBarChart>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">out of 100</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-foreground">{BAND_LABELS[approvalBand]}</p>
    </div>
  );
}
