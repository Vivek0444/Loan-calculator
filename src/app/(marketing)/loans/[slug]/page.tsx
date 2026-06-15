import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn } from "@/components/marketing/fade-in";
import { LoanCategoryIcon } from "@/components/marketing/loan-category-icon";
import { LOAN_CATEGORIES, SITE } from "@/config/site";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

function getCategory(slug: string) {
  return LOAN_CATEGORIES.find((category) => category.slug === slug);
}

export function generateStaticParams() {
  return LOAN_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) {
    return {};
  }
  const title = `${category.name} - Compare Offers | ${SITE.name}`;
  return {
    title,
    description: category.description,
    alternates: {
      canonical: `/loans/${category.slug}`,
    },
    openGraph: {
      title,
      description: category.description,
      url: `${SITE.url}/loans/${category.slug}`,
      siteName: SITE.name,
      type: "website",
    },
  };
}

const COMMON_HIGHLIGHTS = [
  "Free eligibility check, no impact on your credit score",
  "Compare offers from multiple lenders side by side",
  "Transparent, explainable approval estimate",
  "Apply directly with the lender of your choice",
];

export default async function LoanCategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    notFound();
  }

  const otherCategories = LOAN_CATEGORIES.filter((item) => item.slug !== category.slug).slice(
    0,
    4,
  );

  return (
    <>
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="mx-auto max-w-3xl text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <LoanCategoryIcon icon={category.icon} className="size-6" />
              </div>
              <h1 className="mt-4 text-display font-bold text-foreground">{category.name}</h1>
              <p className="mt-3 text-body text-muted-foreground">{category.description}</p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" render={<Link href={`/apply?category=${category.productType}`} />}>
                  Check your eligibility
                  <ArrowRight className="size-4" />
                </Button>
                <Button size="lg" variant="outline" render={<Link href="/advisor" />}>
                  Ask the AI advisor
                </Button>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <FadeIn className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>What you should know</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>{category.description}</p>
                <ul className="space-y-2">
                  {COMMON_HIGHLIGHTS.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.05}>
            <Card>
              <CardHeader>
                <CardTitle>Typical range</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Loan amount
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {category.amountRange}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Indicative interest rate
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {category.rateRange}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Rates and amounts vary by lender and depend on your eligibility. Final terms are
                  decided by the lender.
                </p>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-h2 text-foreground">Explore other loan types</h2>
          </FadeIn>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otherCategories.map((item, index) => (
              <FadeIn key={item.slug} delay={Math.min(index * 0.04, 0.2)}>
                <Link href={`/loans/${item.slug}`} className="block h-full">
                  <Card className="h-full transition-shadow hover:shadow-elevated">
                    <CardHeader>
                      <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                        <LoanCategoryIcon icon={item.icon} className="size-4" />
                      </div>
                      <CardTitle className="mt-3 text-sm">{item.name}</CardTitle>
                    </CardHeader>
                  </Card>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
