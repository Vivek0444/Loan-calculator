/**
 * Tunable weights and thresholds for the eligibility and matching engine
 * (lib/engine). Keeping these in one place lets the rules be re-tuned
 * without touching engine logic. Every value here drives a deterministic,
 * explainable calculation - never a black box model.
 */

/** Weighted factors that make up the 0-100 eligibility score. Must sum to 1. */
export const SCORING_WEIGHTS = {
  creditScoreBand: 0.3,
  dti: 0.25,
  incomeStability: 0.15,
  bankingBalance: 0.1,
  defaultsHistory: 0.1,
  ageBand: 0.05,
  loanToIncome: 0.05,
} as const;

/** Credit score (300-900) mapped to a normalised 0-100 sub-score. */
export const CREDIT_SCORE_BANDS = [
  { min: 750, max: 900, score: 100, label: "Excellent" },
  { min: 700, max: 749, score: 80, label: "Good" },
  { min: 650, max: 699, score: 60, label: "Fair" },
  { min: 600, max: 649, score: 40, label: "Needs improvement" },
  { min: 300, max: 599, score: 20, label: "Poor" },
] as const;

/** DTI / FOIR (existing EMIs + proposed EMI over net monthly income). */
export const DTI_BANDS = [
  { max: 0.35, score: 100, label: "Healthy" },
  { max: 0.45, score: 75, label: "Comfortable" },
  { max: 0.55, score: 45, label: "Stretched" },
  { max: 1, score: 15, label: "High" },
] as const;

/** Years employed (salaried) or years in business (self employed). */
export const INCOME_STABILITY_BANDS = [
  { minYears: 5, score: 100 },
  { minYears: 2, score: 75 },
  { minYears: 1, score: 50 },
  { minYears: 0, score: 25 },
] as const;

/** Average monthly bank balance expressed as a multiple of the proposed EMI. */
export const BANKING_BALANCE_BANDS = [
  { minMultiple: 6, score: 100 },
  { minMultiple: 3, score: 75 },
  { minMultiple: 1, score: 50 },
  { minMultiple: 0, score: 25 },
] as const;

/** Past loan default history. */
export const DEFAULTS_HISTORY_SCORES = {
  none: 100,
  oneResolved: 60,
  activeOrMultiple: 10,
} as const;

/** Working-age window. Outside this range the applicant is still eligible
 * but the age factor contributes less to the overall score. */
export const AGE_BANDS = [
  { min: 25, max: 55, score: 100 },
  { min: 21, max: 60, score: 70 },
  { min: 0, max: 120, score: 30 },
] as const;

/** Requested amount expressed as a multiple of declared annual income. */
export const LOAN_TO_INCOME_BANDS = [
  { max: 2, score: 100 },
  { max: 4, score: 70 },
  { max: 6, score: 40 },
  { max: Infinity, score: 10 },
] as const;

/** Overall score -> approval band and indicative approval probability range. */
export const APPROVAL_BANDS = [
  { min: 75, band: "High", pctLow: 70, pctHigh: 90 },
  { min: 50, band: "Medium", pctLow: 40, pctHigh: 69 },
  { min: 0, band: "Low", pctLow: 10, pctHigh: 39 },
] as const;

/** Per loan-type multiplier applied to FOIR headroom when suggesting an
 * amount, EMI and tenure. */
export const SUGGESTED_AMOUNT_MULTIPLIERS: Record<string, number> = {
  personal: 1,
  home: 5,
  business: 2,
  msme: 2,
  working_capital: 1.5,
  education: 2.5,
  car: 1.5,
  gold: 1,
  loan_against_property: 4,
};

/** Default tenure (months) used when the borrower has no preference. */
export const DEFAULT_TENURE_MONTHS: Record<string, number> = {
  personal: 36,
  home: 240,
  business: 60,
  msme: 60,
  working_capital: 36,
  education: 84,
  car: 60,
  gold: 12,
  loan_against_property: 180,
};

/** Indicative annual interest rate used to estimate EMIs before lender
 * matching, in percent. Actual offers come from lender_products. */
export const INDICATIVE_INTEREST_RATE: Record<string, number> = {
  personal: 13,
  home: 9,
  business: 16,
  msme: 17,
  working_capital: 15,
  education: 11,
  car: 11,
  gold: 12,
  loan_against_property: 10.5,
};
