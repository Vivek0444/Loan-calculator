import { TESTIMONIALS } from "@/config/site";
import { FadeIn, StaggerGroup, StaggerItem } from "./fade-in";

function Stars() {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className="size-3.5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-white/[0.02] border-y border-white/[0.06]">
      <div className="mx-auto max-w-7xl">
        <FadeIn className="text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-400 uppercase mb-4">
            Testimonials
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight">
            Trusted by borrowers
            <br />
            <span className="text-zinc-500">across India.</span>
          </h2>
        </FadeIn>

        <StaggerGroup className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" delay={0.05}>
          {TESTIMONIALS.map((testimonial) => (
            <StaggerItem key={testimonial.name}>
              <div className="h-full rounded-2xl border border-white/[0.07] bg-white/[0.03] p-8 flex flex-col">
                <Stars />
                {/* Big quote mark */}
                <div className="mt-4 mb-3 text-[3.5rem] font-serif leading-none text-amber-400/25">
                  &ldquo;
                </div>
                <p className="flex-1 text-[15px] text-zinc-300 leading-relaxed">
                  {testimonial.quote}
                </p>
                <div className="mt-8 flex items-center gap-3 border-t border-white/[0.06] pt-6">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-sm font-bold text-amber-400">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{testimonial.name}</p>
                    <p className="text-xs text-zinc-600">{testimonial.location}</p>
                  </div>
                  <span className="ml-auto text-xs text-zinc-700">{testimonial.loanType}</span>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <p className="mt-10 text-center text-xs text-zinc-700">
          Names and quotes are illustrative examples and do not represent real customers.
        </p>
      </div>
    </section>
  );
}
