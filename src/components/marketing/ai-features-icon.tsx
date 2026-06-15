import {
  Calculator,
  FileSearch,
  Gauge,
  GitCompare,
  HeartPulse,
  ShieldCheck,
  type LucideProps,
} from "lucide-react";
import type { AiFeature } from "@/config/site";

const ICONS: Record<AiFeature["icon"], React.ComponentType<LucideProps>> = {
  Gauge,
  HeartPulse,
  Calculator,
  GitCompare,
  FileSearch,
  ShieldCheck,
};

export function AiFeatureIcon({ icon, ...props }: { icon: AiFeature["icon"] } & LucideProps) {
  const Icon = ICONS[icon];
  return <Icon {...props} />;
}
