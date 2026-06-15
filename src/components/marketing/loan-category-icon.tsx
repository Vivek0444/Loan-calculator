import {
  Briefcase,
  Building2,
  Car,
  CreditCard,
  Factory,
  Gem,
  GraduationCap,
  Home,
  Landmark,
  Rocket,
  Wallet,
  type LucideProps,
} from "lucide-react";
import type { LoanCategory } from "@/config/site";

const ICONS: Record<LoanCategory["icon"], React.ComponentType<LucideProps>> = {
  Wallet,
  Home,
  Briefcase,
  Building2,
  GraduationCap,
  Car,
  Gem,
  Landmark,
  Rocket,
  CreditCard,
  Factory,
};

export function LoanCategoryIcon({
  icon,
  ...props
}: { icon: LoanCategory["icon"] } & LucideProps) {
  const Icon = ICONS[icon];
  return <Icon {...props} />;
}
