import {
  AGE_BANDS,
  APPROVAL_BANDS,
  BANKING_BALANCE_BANDS,
  CREDIT_SCORE_BANDS,
  DEFAULT_TENURE_MONTHS,
  DEFAULTS_HISTORY_SCORES,
  DTI_BANDS,
  INCOME_STABILITY_BANDS,
  INDICATIVE_INTEREST_RATE,
  LOAN_TO_INCOME_BANDS,
  SCORING_WEIGHTS,
  SUGGESTED_AMOUNT_MULTIPLIERS,
} from "@/config/scoring";
import { calculateAge, computeEmi, computePrincipalFromEmi } from "@/lib/engine/math";
import type {
  ApprovalBand,
  EligibilityEngineInput,
  EligibilityFactor,
  EligibilityResult,
} from "@/lib/engine/types";

/** Target FOIR (Fixed Obligation to Income Ratio) ceiling used to size the
 * suggested EMI: total obligations (existing EMIs + new EMI) should not
 * exceed this share of net monthly income. */
const TARGET_FOIR = 0.5;

/** Neutral sub-score used when the applicant has not shared a credit score. */
const UNKNOWN_CREDIT_SCORE = 55;

function findBandScore<T extends { score: number }>(
  bands: readonly T[],
  predicate: (band: T) => boolean,
  fallback: number,
): number {
  const match = bands.find(predicate);
  return match ? match.score : fallback;
}

function creditScoreBandScore(creditScoreKnown: boolean, creditScore?: number): number {
  if (!creditScoreKnown || creditScore === undefined) {
    return UNKNOWN_CREDIT_SCORE;
  }
  return findBandScore(
    CREDIT_SCORE_BANDS,
    (band) => creditScore >= band.min && creditScore <= band.max,
    20,
  );
}

function dtiScore(dti: number): number {
  return findBandScore(DTI_BANDS, (band) => dti <= band.max, 15);
}

function incomeStabilityScore(yearsInRole: number): number {
  const sorted = [...INCOME_STABILITY_BANDS].sort((a, b) => b.minYears - a.minYears);
  return findBandScore(sorted, (band) => yearsInRole >= band.minYears, 25);
}

function bankingBalanceScore(balanceMultiple: number): number {
  const sorted = [...BANKING_BALANCE_BANDS].sort((a, b) => b.minMultiple - a.minMultiple);
  return findBandScore(sorted, (band) => balanceMultiple >= band.minMultiple, 25);
}

function ageBandScore(age: number): number {
  return findBandScore(AGE_BANDS, (band) => age >= band.min && age <= band.max, 30);
}

function loanToIncomeScore(loanAmount: number, annualIncome: number): number {
  if (annualIncome <= 0) {
    return 10;
  }
  const ratio = loanAmount / annualIncome;
  return findBandScore(LOAN_TO_INCOME_BANDS, (band) => ratio <= band.max, 10);
}

function approvalBandFor(score: number): { band: ApprovalBand; pctLow: number; pctHigh: number } {
  const match =
    APPROVAL_BANDS.find((band) => score >= band.min) ?? APPROVAL_BANDS[APPROVAL_BANDS.length - 1];
  return { band: match.band as ApprovalBand, pctLow: match.pctLow, pctHigh: match.pctHigh };
}

/**
 * Runs the deterministic, explainable eligibility engine described in
 * Section 5 of the spec. Every output is derived from a weighted combination
 * of named sub-scores (see `SCORING_WEIGHTS`), so the result can always be
 * explained back to the borrower via `factors.helps` / `factors.improve`.
 */
export function runEligibilityEngine(input: EligibilityEngineInput): EligibilityResult {
  const { requirements, profile, employment, financials, credit, banking } = input;

  const netMonthlyIncome = financials.monthlyIncome + (financials.otherMonthlyIncome ?? 0);
  const existingEmis = financials.existingEmis ?? 0;
  const age = calculateAge(profile.dob);

  const indicativeRate =
    INDICATIVE_INTEREST_RATE[requirements.loanType] ?? INDICATIVE_INTEREST_RATE.personal;
  const tenureMonths =
    requirements.tenurePreferenceMonths && requirements.tenurePreferenceMonths > 0
      ? requirements.tenurePreferenceMonths
      : DEFAULT_TENURE_MONTHS[requirements.loanType] ?? DEFAULT_TENURE_MONTHS.personal;

  const requestedEmi = computeEmi(requirements.loanAmount, indicativeRate, tenureMonths);
  const dti = netMonthlyIncome > 0 ? (existingEmis + requestedEmi) / netMonthlyIncome : 1;

  const avgMonthlyBalance = banking.hasBankAccount ? banking.avgMonthlyBalance ?? 0 : 0;
  const balanceMultiple = requestedEmi > 0 ? avgMonthlyBalance / requestedEmi : 0;

  const yearsInRole =
    employment.employmentType === "unemployed" || employment.employmentType === "student"
      ? 0
      : employment.yearsInRole;

  const annualIncome = netMonthlyIncome * 12;

  const subScores: EligibilityFactor[] = [
    {
      key: "creditScoreBand",
      label: "Credit score",
      score: creditScoreBandScore(credit.creditScoreKnown, credit.creditScore),
      weight: SCORING_WEIGHTS.creditScoreBand,
    },
    {
      key: "dti",
      label: "Debt-to-income ratio",
      score: dtiScore(dti),
      weight: SCORING_WEIGHTS.dti,
    },
    {
      key: "incomeStability",
      label: "Income stability",
      score: incomeStabilityScore(yearsInRole),
      weight: SCORING_WEIGHTS.incomeStability,
    },
    {
      key: "bankingBalance",
      label: "Banking balance",
      score: bankingBalanceScore(balanceMultiple),
      weight: SCORING_WEIGHTS.bankingBalance,
    },
    {
      key: "defaultsHistory",
      label: "Repayment history",
      score: DEFAULTS_HISTORY_SCORES[credit.defaultsHistory],
      weight: SCORING_WEIGHTS.defaultsHistory,
    },
    {
      key: "ageBand",
      label: "Age",
      score: ageBandScore(age),
      weight: SCORING_WEIGHTS.ageBand,
    },
    {
      key: "loanToIncome",
      label: "Requested amount vs income",
      score: loanToIncomeScore(requirements.loanAmount, annualIncome),
      weight: SCORING_WEIGHTS.loanToIncome,
    },
  ];

  const rawScore = subScores.reduce((total, factor) => total + factor.score * factor.weight, 0);
  const score = Math.round(rawScore);

  const { band: approvalBand, pctLow: approvalPctLow, pctHigh: approvalPctHigh } =
    approvalBandFor(score);

  const financialHealthWeights: Record<string, number> = {
    dti: 0.4,
    incomeStability: 0.25,
    bankingBalance: 0.2,
    defaultsHistory: 0.15,
  };
  const financialHealthScore = Math.round(
    subScores
      .filter((factor) => factor.key in financialHealthWeights)
      .reduce((total, factor) => total + factor.score * financialHealthWeights[factor.key], 0),
  );

  const riskWeights: Record<string, number> = {
    creditScoreBand: 0.5,
    defaultsHistory: 0.3,
    loanToIncome: 0.2,
  };
  const creditworthiness = Math.round(
    subScores
      .filter((factor) => factor.key in riskWeights)
      .reduce((total, factor) => total + factor.score * riskWeights[factor.key], 0),
  );
  const riskScore = 100 - creditworthiness;

  // Suggested amount/EMI/tenure: size the EMI to a target FOIR, apply the
  // loan-type multiplier to the resulting headroom, then convert back to a
  // principal at the indicative rate and tenure.
  const availableForEmi = Math.max(0, netMonthlyIncome * TARGET_FOIR - existingEmis);
  const multiplier = SUGGESTED_AMOUNT_MULTIPLIERS[requirements.loanType] ?? 1;
  const adjustedHeadroom = availableForEmi * multiplier;
  const suggestedAmount = Math.max(
    0,
    Math.round(computePrincipalFromEmi(adjustedHeadroom, indicativeRate, tenureMonths)),
  );
  const suggestedEmi = Math.round(computeEmi(suggestedAmount, indicativeRate, tenureMonths));

  const factors = buildFactors({
    subScores,
    creditScoreKnown: credit.creditScoreKnown,
    dti,
    balanceMultiple,
    yearsInRole,
    employmentType: employment.employmentType,
  });

  return {
    score,
    approvalBand,
    approvalPctLow,
    approvalPctHigh,
    dti,
    financialHealthScore,
    riskScore,
    suggestedAmount,
    suggestedEmi,
    suggestedTenureMonths: tenureMonths,
    indicativeInterestRate: indicativeRate,
    netMonthlyIncome,
    requestedEmi: Math.round(requestedEmi),
    factors,
    subScores,
  };
}

function buildFactors({
  subScores,
  creditScoreKnown,
  dti,
  balanceMultiple,
  yearsInRole,
  employmentType,
}: {
  subScores: EligibilityFactor[];
  creditScoreKnown: boolean;
  dti: number;
  balanceMultiple: number;
  yearsInRole: number;
  employmentType: string;
}): { helps: string[]; improve: string[] } {
  const helps: string[] = [];
  const improve: string[] = [];

  const byKey = (key: string) => subScores.find((factor) => factor.key === key)?.score ?? 0;

  if (byKey("creditScoreBand") >= 80) {
    helps.push("Your credit score is in a strong band, which lenders view favourably.");
  } else if (!creditScoreKnown) {
    improve.push(
      "Add your credit score for a more accurate result - lenders weigh this heavily.",
    );
  } else if (byKey("creditScoreBand") < 60) {
    improve.push(
      "Your credit score is on the lower side. Paying down existing balances can help raise it over time.",
    );
  }

  if (dti <= 0.35) {
    helps.push("Your existing and proposed EMIs are a healthy share of your income.");
  } else if (dti > 0.5) {
    improve.push(
      "Your total EMIs would take up a large share of your income. Consider a smaller loan amount or longer tenure.",
    );
  }

  if (yearsInRole >= 2) {
    helps.push("Your employment history shows good income stability.");
  } else if (employmentType === "unemployed" || employmentType === "student") {
    improve.push("Lenders generally require a steady income source to approve a loan.");
  } else {
    improve.push("A longer track record in your current role or business will strengthen future applications.");
  }

  if (balanceMultiple >= 3) {
    helps.push("Your average bank balance comfortably covers the estimated EMI.");
  } else if (balanceMultiple < 1) {
    improve.push("Maintaining a higher average bank balance can improve your approval chances.");
  }

  if (byKey("defaultsHistory") === 100) {
    helps.push("You have a clean repayment history with no past defaults.");
  } else if (byKey("defaultsHistory") <= 10) {
    improve.push("Resolving any active defaults will significantly improve your eligibility.");
  }

  if (byKey("loanToIncome") >= 70) {
    helps.push("The amount you're requesting is well aligned with your income.");
  } else if (byKey("loanToIncome") <= 40) {
    improve.push("The requested amount is high relative to your income - a smaller amount may have a higher approval chance.");
  }

  return {
    helps: helps.length > 0 ? helps : ["You meet the basic criteria most lenders look for."],
    improve,
  };
}
