import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LOAN_CATEGORIES } from "@/config/site";
import { FadeIn } from "./fade-in";
import { LoanCategoryIcon } from "./loan-category-icon";

export function LoanCategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" id="loan-categories">
      <FadeIn>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-h2 text-foreground">Loans for every need</h2>
          <p className="mt-3 text-muted-foreground">
            Whichever loan you&apos;re looking for, we match you with lenders who actually fit
            your profile.
          </p>
        </div>
      </FadeIn>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LOAN_CATEGORIES.map((category, index) => (
          <FadeIn key={category.slug} delay={Math.min(index * 0.04, 0.3)}>
            <Link href={`/loans/${category.slug}`} className="block h-full">
              <Card className="h-full transition-shadow hover:shadow-elevated">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                    <LoanCategoryIcon icon={category.icon} className="size-5" />
                  </div>
                  <CardTitle className="mt-3 text-base">{category.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{category.shortDescription}</p>
                  <p className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
                    Explore
                    <ArrowRight className="size-3.5" />
                  </p>
                </CardContent>
              </Card>
            </Link>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
