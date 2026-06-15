import type { Metadata } from "next";
import { ApplyWizard } from "@/components/wizard/apply-wizard";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `Check Your Eligibility | ${SITE.name}`,
  description:
    "Answer a few questions about your income, employment and credit profile to get a free, instant loan eligibility estimate.",
};

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return <ApplyWizard initialLoanType={category} />;
}
