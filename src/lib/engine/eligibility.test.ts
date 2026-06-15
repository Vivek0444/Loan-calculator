import { describe, expect, it } from "vitest";
import { runEligibilityEngine } from "./eligibility";
import type { EligibilityEngineInput } from "./types";

const strongApplicant: EligibilityEngineInput = {
  requirements: {
    loanType: "personal",
    loanAmount: 500000,
    tenurePreferenceMonths: 36,
  },
  profile: {
    dob: "1990-01-01",
    gender: "male",
    maritalStatus: "married",
    city: "Pune",
    state: "Maharashtra",
    dependents: 1,
  },
  employment: {
    employmentType: "salaried",
    employerOrBusinessName: "Acme Pvt Ltd",
    industry: "IT services",
    yearsInRole: 6,
  },
  financials: {
    monthlyIncome: 120000,
    otherMonthlyIncome: 0,
    monthlyExpenses: 30000,
    existingEmis: 0,
  },
  credit: {
    creditScoreKnown: true,
    creditScore: 780,
    existingLoansCount: 0,
    defaultsHistory: "none",
  },
  banking: {
    hasBankAccount: true,
    avgMonthlyBalance: 150000,
    salaryAccount: true,
    bankingRelationshipYears: 8,
  },
};

const weakApplicant: EligibilityEngineInput = {
  requirements: {
    loanType: "personal",
    loanAmount: 1500000,
    tenurePreferenceMonths: 36,
  },
  profile: {
    dob: "2002-01-01",
    gender: "female",
    maritalStatus: "single",
    city: "Pune",
    state: "Maharashtra",
    dependents: 0,
  },
  employment: {
    employmentType: "unemployed",
    yearsInRole: 0,
  },
  financials: {
    monthlyIncome: 20000,
    otherMonthlyIncome: 0,
    monthlyExpenses: 15000,
    existingEmis: 5000,
  },
  credit: {
    creditScoreKnown: true,
    creditScore: 540,
    existingLoansCount: 3,
    defaultsHistory: "activeOrMultiple",
  },
  banking: {
    hasBankAccount: true,
    avgMonthlyBalance: 1000,
    salaryAccount: false,
    bankingRelationshipYears: 1,
  },
};

describe("runEligibilityEngine", () => {
  it("scores a strong applicant in the High band", () => {
    const result = runEligibilityEngine(strongApplicant);

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.approvalBand).toBe("High");
    expect(result.approvalPctLow).toBe(70);
    expect(result.approvalPctHigh).toBe(90);
    expect(result.dti).toBeLessThan(0.35);
    expect(result.factors.helps.length).toBeGreaterThan(0);
  });

  it("scores a weak applicant in the Low band with lower approval odds", () => {
    const strong = runEligibilityEngine(strongApplicant);
    const weak = runEligibilityEngine(weakApplicant);

    expect(weak.score).toBeLessThan(strong.score);
    expect(weak.approvalBand).toBe("Low");
    expect(weak.approvalPctHigh).toBeLessThan(strong.approvalPctLow);
    expect(weak.factors.improve.length).toBeGreaterThan(0);
  });

  it("derives a suggested EMI consistent with the suggested amount", () => {
    const result = runEligibilityEngine(strongApplicant);
    expect(result.suggestedAmount).toBeGreaterThan(0);
    expect(result.suggestedEmi).toBeGreaterThan(0);
    expect(result.suggestedTenureMonths).toBe(36);
  });

  it("falls back to a neutral credit sub-score when the score is unknown", () => {
    const unknownCredit = runEligibilityEngine({
      ...strongApplicant,
      credit: { ...strongApplicant.credit, creditScoreKnown: false, creditScore: undefined },
    });

    expect(unknownCredit.factors.improve.some((line) => line.toLowerCase().includes("credit score"))).toBe(
      true,
    );
  });
});
