import { AI_FEATURES } from "@/config/site";
import { FadeIn, StaggerGroup, StaggerItem } from "./fade-in";
import { AiFeatureIcon } from "./ai-features-icon";

export function AiFeaturesSection() {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <FadeIn className="text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-400 uppercase mb-4">
            AI Engine
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight">
            Built to get you
            <br />
            <span className="text-zinc-500">the best possible deal.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-base text-zinc-500 leading-relaxed">
            Every recommendation is powered by a transparent, explainable rules
            engine — not a black box.
          </p>
        </FadeIn>

        <StaggerGroup className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" delay={0.05}>
          {AI_FEATURES.map((feature) => (
            <StaggerItem key={feature.name}>
              <div className="group h-full rounded-2xl border border-white/[0.07] bg-white/[0.03] p-8 hover:bg-white/[0.06] hover:border-white/[0.12] transition-all duration-300 cursor-default">
                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-amber-400/10 group-hover:bg-amber-400/15 transition-colors duration-300">
                  <AiFeatureIcon icon={feature.icon} className="size-6 text-amber-400" />
                </div>
                <h3 className="mb-2.5 text-base font-semibold text-white">
                  {feature.name}
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
