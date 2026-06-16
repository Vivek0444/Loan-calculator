import { ArrowRight } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/config/site";
import { FadeIn } from "./fade-in";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 px-4 sm:px-6 lg:px-8 bg-white/[0.02] border-y border-white/[0.06]">
      <div className="mx-auto max-w-7xl">
        <FadeIn>
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-400 uppercase mb-4">
            How it works
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight max-w-lg">
            From 0 to offer
            <br />
            <span className="text-zinc-500">in five steps.</span>
          </h2>
        </FadeIn>

        <div className="mt-20 border-t border-white/[0.06]">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <FadeIn key={step.title} delay={index * 0.07}>
              <div className="group flex items-start gap-8 border-b border-white/[0.06] py-10 hover:bg-white/[0.02] transition-colors duration-200 px-2 rounded-sm">
                {/* Step number */}
                <span className="shrink-0 w-20 text-[3.5rem] font-bold leading-none tracking-tighter text-white/[0.07] group-hover:text-amber-400/20 transition-colors duration-300 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-base text-zinc-500 leading-relaxed max-w-md">
                    {step.description}
                  </p>
                </div>

                {/* Arrow */}
                <ArrowRight className="size-5 shrink-0 mt-1 text-zinc-800 group-hover:text-amber-400 group-hover:translate-x-1 transition-all duration-200" />
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
