import { describe, expect, it } from "vitest";
import { SCORING_WEIGHTS } from "./scoring";

describe("SCORING_WEIGHTS", () => {
  it("sums to 1 so the eligibility score stays on a 0-100 scale", () => {
    const total = Object.values(SCORING_WEIGHTS).reduce((sum, weight) => sum + weight, 0);
    expect(total).toBeCloseTo(1, 5);
  });
});
