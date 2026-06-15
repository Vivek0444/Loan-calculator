import Link from "next/link";
import { ArrowRight, MessageCircleQuestion, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FadeIn } from "./fade-in";

const GAUGE_SCORE = 78;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 42;

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/60 to-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <FadeIn>
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="size-3" />
            AI powered loan matching
          </Badge>
          <h1 className="text-display text-foreground">
            Find the Right Loan in Minutes with AI
          </h1>
          <p className="mt-4 max-w-xl text-body text-muted-foreground">
            Get an instant eligibility check, see your approval probability, and compare
            personalised offers from multiple lenders - all in one place, completely free.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" render={<Link href="/apply" />}>
              Check Eligibility Now
              <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/advisor" />}>
              <MessageCircleQuestion />
              Talk to AI Advisor
            </Button>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
            <span>Free for borrowers. We never charge you a fee.</span>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div
            className="relative mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-floating"
            aria-hidden="true"
          >
            <p className="text-sm font-medium text-muted-foreground">Your AI analysis</p>
            <div className="mt-4 flex items-center gap-6">
              <div className="relative size-28 shrink-0">
                <svg viewBox="0 0 100 100" className="size-28 -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-muted"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(GAUGE_SCORE / 100) * GAUGE_CIRCUMFERENCE} ${GAUGE_CIRCUMFERENCE}`}
                    className="text-accent"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-foreground">{GAUGE_SCORE}</span>
                  <span className="text-[10px] text-muted-foreground">Eligibility</span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Approval probability</p>
                <p className="text-h3 font-bold text-primary">High</p>
                <p className="text-xs text-muted-foreground">Indicative range: 70% - 90%</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge variant="secondary">Recommended</Badge>
              <Badge variant="secondary">Best Interest Rate</Badge>
              <Badge variant="secondary">Fastest Approval</Badge>
            </div>
            <div className="mt-6 space-y-2 rounded-xl bg-muted p-4">
              <p className="text-xs font-semibold text-muted-foreground">What helped</p>
              <p className="text-sm text-foreground">
                A credit score above 750 raised your approval chances.
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
