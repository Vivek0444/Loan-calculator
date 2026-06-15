import { Lock, Sparkles, Timer, Users } from "lucide-react";
import { FadeIn } from "./fade-in";

const TRUST_ITEMS = [
  {
    icon: Users,
    label: "50+ lending partners",
    note: "(placeholder - partner count grows as agreements are signed)",
  },
  {
    icon: Sparkles,
    label: "AI powered matching",
  },
  {
    icon: Lock,
    label: "Secure, encrypted data",
  },
  {
    icon: Timer,
    label: "Instant eligibility check",
  },
];

export function TrustBar() {
  return (
    <section className="border-y border-border bg-muted/40">
      <FadeIn>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {TRUST_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-3" title={item.note}>
              <item.icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}
