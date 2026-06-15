import { describe, expect, it } from "vitest";
import { calculateAge, computeEmi, computePrincipalFromEmi } from "./math";

describe("computeEmi", () => {
  it("matches the standard amortization formula", () => {
    // ₹5,00,000 at 12% for 24 months ≈ ₹23,536.74
    expect(computeEmi(500000, 12, 24)).toBeCloseTo(23536.74, 1);
  });

  it("returns a simple division when the rate is zero", () => {
    expect(computeEmi(120000, 0, 12)).toBeCloseTo(10000, 5);
  });

  it("returns 0 for non-positive principal or tenure", () => {
    expect(computeEmi(0, 10, 12)).toBe(0);
    expect(computeEmi(100000, 10, 0)).toBe(0);
  });
});

describe("computePrincipalFromEmi", () => {
  it("is the inverse of computeEmi", () => {
    const principal = 500000;
    const rate = 12;
    const tenure = 24;
    const emi = computeEmi(principal, rate, tenure);
    expect(computePrincipalFromEmi(emi, rate, tenure)).toBeCloseTo(principal, 1);
  });

  it("returns 0 for non-positive emi or tenure", () => {
    expect(computePrincipalFromEmi(0, 10, 12)).toBe(0);
    expect(computePrincipalFromEmi(1000, 10, 0)).toBe(0);
  });
});

describe("calculateAge", () => {
  it("computes whole years from a date of birth", () => {
    const now = new Date();
    const dob = new Date(now.getFullYear() - 30, now.getMonth(), now.getDate());
    expect(calculateAge(dob.toISOString().slice(0, 10))).toBe(30);
  });

  it("returns 0 for an invalid date", () => {
    expect(calculateAge("not-a-date")).toBe(0);
  });
});
