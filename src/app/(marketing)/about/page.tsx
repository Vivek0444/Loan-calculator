import type { Metadata } from "next";
import { FadeIn } from "@/components/marketing/fade-in";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `About us - ${SITE.name}`,
  description: `${SITE.name} is a loan aggregator and Lending Service Provider helping borrowers across India discover, compare and apply for loans.`,
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-display font-bold text-foreground">About {SITE.name}</h1>
        <div className="prose mt-6 space-y-4 text-sm text-muted-foreground">
          <p>
            {SITE.name} is a loan aggregator and Lending Service Provider (LSP). We help
            borrowers across India discover, compare and apply for personal, home, business and
            other loans from a panel of partner banks and NBFCs.
          </p>
          <p>
            We are not a bank or a non-banking financial company (NBFC), and we do not lend
            money ourselves. Every loan is sanctioned and disbursed by the partner lender you
            choose, subject to their own credit policy and verification.
          </p>
          <p>
            Our AI powered eligibility engine uses a transparent, rules-based approach to
            estimate your approval chances and match you with lenders whose products fit your
            profile - there is no black-box scoring and every result comes with an explanation
            of the factors that were considered.
          </p>
          <p>
            Checking your eligibility and comparing offers on {SITE.name} is always free for
            borrowers. We are compensated by lenders only when a loan is successfully
            disbursed.
          </p>
          <h2 className="text-h3 text-foreground">Our commitment</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>We show you every matching offer, not just the ones that pay us the most.</li>
            <li>We never store your raw Aadhaar number - only whether one is available.</li>
            <li>
              We ask for your explicit consent before storing your information or sharing it
              with a lender.
            </li>
            <li>We never charge borrowers any fee for using our platform.</li>
          </ul>
        </div>
      </FadeIn>
    </section>
  );
}
