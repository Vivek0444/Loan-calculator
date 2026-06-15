/**
 * Consent ledger constants. Each entry corresponds to a row written to the
 * append-only `consents` table whenever a borrower grants (or declines) a
 * purpose. `CONSENT_POLICY_VERSION` should be bumped whenever the wording of
 * the consent copy changes materially.
 */
export const CONSENT_POLICY_VERSION = "2026-06-01";

export const CONSENT_PURPOSES = {
  eligibilityCheck: "eligibility_check",
  lenderSharing: "lender_sharing",
  marketing: "marketing_communications",
} as const;

export type ConsentPurpose = (typeof CONSENT_PURPOSES)[keyof typeof CONSENT_PURPOSES];
