import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LOAN_CATEGORIES } from "@/config/site";
import { FadeIn } from "./fade-in";
import { LoanCategoryIcon } from "./loan-category-icon";

export function LoanCategoriesSection() {
  return (
    <section id="loan-categories" className="py-28 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <FadeIn>
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-400 uppercase mb-4">
            Loan Products
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight max-w-lg">
            Every loan type.
            <br />
            <span className="text-zinc-500">One platform.</span>
          </h2>
          <p className="mt-5 max-w-md text-base text-zinc-500 leading-relaxed">
            Whichever loan you&apos;re looking for, we match you with lenders
            who actually fit your profile.
          </p>
        </FadeIn>

        {/* Grid with hairline borders via gap + bg-color trick */}
        <div className="mt-16 rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.07]">
          <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
            {LOAN_CATEGORIES.map((category, index) => (
              <FadeIn key={category.slug} delay={Math.min(index * 0.03, 0.2)}>
                <Link
                  href={`/loans/${category.slug}`}
                  className="group block bg-[#090909] p-8 hover:bg-[#111] transition-colors duration-200"
                >
                  <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-white/[0.05] text-amber-400 group-hover:bg-amber-400/10 transition-colors duration-200">
                    <LoanCategoryIcon icon={category.icon} className="size-6" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1.5">
                    {category.name}
                  </h3>
                  <p className="text-sm text-zinc-500 leading-relaxed mb-5">
                    {category.shortDescription}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-700">{category.amountRange}</span>
                    <span className="flex items-center gap-1 text-xs font-medium text-amber-400 opacity-0 group-hover:opacity-100 translate-x-[-4px] group-hover:translate-x-0 transition-all duration-200">
                      Explore <ArrowRight className="size-3" />
                    </span>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
