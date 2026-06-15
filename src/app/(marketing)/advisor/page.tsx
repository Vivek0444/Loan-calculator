import type { Metadata } from "next";
import { FadeIn } from "@/components/marketing/fade-in";
import { ChatWindow } from "@/components/advisor/chat-window";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `AI Advisor - ${SITE.name}`,
  description:
    "Chat with the LoanPilot AI advisor to get guidance on loan eligibility, credit health and choosing the right lender.",
  alternates: {
    canonical: "/advisor",
  },
};

export default async function AdvisorPage({
  searchParams,
}: {
  searchParams: Promise<{ resultId?: string }>;
}) {
  const { resultId } = await searchParams;

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="mb-6 text-center">
          <h1 className="text-display font-bold text-foreground">AI Advisor</h1>
          <p className="mt-3 text-body text-muted-foreground">
            Get instant, personalised guidance on your loan eligibility, credit health and document
            checklist.
          </p>
        </div>
        <ChatWindow resultId={resultId} />
      </FadeIn>
    </section>
  );
}
