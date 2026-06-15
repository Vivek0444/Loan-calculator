/** Monthly EMI for a given principal, annual interest rate (%) and tenure in months. */
export function computeEmi(principal: number, annualRatePercent: number, tenureMonths: number): number {
  if (principal <= 0 || tenureMonths <= 0) {
    return 0;
  }
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) {
    return principal / tenureMonths;
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

/** Inverse of computeEmi: the principal that a given EMI can service. */
export function computePrincipalFromEmi(
  emi: number,
  annualRatePercent: number,
  tenureMonths: number,
): number {
  if (emi <= 0 || tenureMonths <= 0) {
    return 0;
  }
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) {
    return emi * tenureMonths;
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return (emi * (factor - 1)) / (monthlyRate * factor);
}

/** Age in completed years as of today, from an ISO date-of-birth string. */
export function calculateAge(dob: string): number {
  const birthDate = new Date(dob);
  if (Number.isNaN(birthDate.getTime())) {
    return 0;
  }
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}
