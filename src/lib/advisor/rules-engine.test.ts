import { describe, expect, it } from "vitest";
import { generateRuleBasedReply } from "./rules-engine";
import type { AdvisorContext } from "./types";

const baseContext: AdvisorContext = {
  fullName: "Priya Sharma",
  loanType: "personal",
  loanAmount: 500000,
  score: 78,
  approvalBand: "High",
  approvalPctLow: 70,
  approvalPctHigh: 90,
  dti: 0.32,
  suggestedAmount: 450000,
  suggestedEmi: 12500,
  suggestedTenureMonths: 36,
  indicativeInterestRate: 13.5,
  helps: ["Stable salaried income for 4 years"],
  improve: ["Pay down your existing credit card balance"],
  lenderMatches: [
    {
      lenderId: "lender-1",
      lenderName: "Apex Bank",
      lenderType: "bank",
      logoUrl: null,
      productId: "product-1",
      productType: "personal",
      interestRateLow: 11,
      interestRateHigh: 16,
      processingFeePct: 1,
      approvalChance: "High",
      expectedDays: 2,
      requiredDocs: ["PAN card", "Bank statements"],
      maxEligibleAmount: 500000,
      badges: ["Lowest rate"],
    },
  ],
};

const emptyContext: AdvisorContext = {};

describe("generateRuleBasedReply", () => {
  it("greets the borrower and mentions their score when a result exists", () => {
    const reply = generateRuleBasedReply("Hi there", baseContext);
    expect(reply).toContain("Priya");
    expect(reply).toContain("78/100");
  });

  it("nudges towards the eligibility check when there is no result yet", () => {
    const reply = generateRuleBasedReply("Hi", emptyContext);
    expect(reply).toContain("eligibility check");
  });

  it("answers score questions using the approval band", () => {
    const reply = generateRuleBasedReply("What's my eligibility score?", baseContext);
    expect(reply).toContain("78/100");
    expect(reply).toContain("High");
  });

  it("lists improvement tips from the context", () => {
    const reply = generateRuleBasedReply("How can I improve my credit score?", baseContext);
    expect(reply).toContain("Pay down your existing credit card balance");
  });

  it("describes documents needed for the top matched lender", () => {
    const reply = generateRuleBasedReply("What documents do I need?", baseContext);
    expect(reply).toContain("Apex Bank");
    expect(reply).toContain("PAN card");
  });

  it("lists matched lenders with rates", () => {
    const reply = generateRuleBasedReply("Which lenders match me?", baseContext);
    expect(reply).toContain("Apex Bank");
    expect(reply).toContain("11%-16%");
  });

  it("explains the suggested EMI and tenure", () => {
    const reply = generateRuleBasedReply("How much EMI can I afford?", baseContext);
    expect(reply).toContain("36 months");
    expect(reply).toContain("13.5%");
  });

  it("explains DTI using the context value", () => {
    const reply = generateRuleBasedReply("What is my DTI?", baseContext);
    expect(reply).toContain("32%");
  });

  it("falls back to a generic help message for unrecognised messages", () => {
    const reply = generateRuleBasedReply("blah blah blah", baseContext);
    expect(reply).toContain("I can help with");
  });
});
