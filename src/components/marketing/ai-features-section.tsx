import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AI_FEATURES } from "@/config/site";
import { AiFeatureIcon } from "./ai-features-icon";
import { FadeIn } from "./fade-in";

export function AiFeaturesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-h2 text-foreground">AI that works for your application</h2>
          <p className="mt-3 text-muted-foreground">
            Every recommendation is backed by a transparent, explainable rules engine - not a
            black box.
          </p>
        </div>
      </FadeIn>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {AI_FEATURES.map((feature, index) => (
          <FadeIn key={feature.name} delay={Math.min(index * 0.05, 0.3)}>
            <Card className="h-full">
              <CardHeader>
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <AiFeatureIcon icon={feature.icon} className="size-5" />
                </div>
                <CardTitle className="mt-3 text-base">{feature.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
