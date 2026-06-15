import { HOW_IT_WORKS_STEPS } from "@/config/site";
import { FadeIn } from "./fade-in";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-secondary/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-h2 text-foreground">How it works</h2>
            <p className="mt-3 text-muted-foreground">
              From a free check to a tracked application in five simple steps.
            </p>
          </div>
        </FadeIn>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <FadeIn key={step.title} delay={index * 0.05}>
              <div className="relative rounded-xl border border-border bg-card p-5 shadow-soft">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {index + 1}
                </div>
                <h3 className="mt-4 text-sm font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
