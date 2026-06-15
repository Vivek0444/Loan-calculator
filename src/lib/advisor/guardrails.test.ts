import { describe, expect, it } from "vitest";
import { checkGuardrails } from "./guardrails";

describe("checkGuardrails", () => {
  it("blocks requests for an approval guarantee", () => {
    const result = checkGuardrails("Can you guarantee my loan will be approved?");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("guarantee");
  });

  it("blocks requests to pull a credit bureau report", () => {
    const result = checkGuardrails("Please check my CIBIL score for me");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("credit_pull");
  });

  it("redirects grievances to the grievance officer", () => {
    const result = checkGuardrails("I want to file a complaint, I think I was scammed");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("grievance");
    expect(result.reply).toContain("Grievance Officer");
  });

  it("blocks sharing of full PAN numbers", () => {
    const result = checkGuardrails("My PAN number is ABCDE1234F");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("personal_data");
  });

  it("blocks sharing of Aadhaar-like numbers", () => {
    const result = checkGuardrails("My Aadhaar is 1234 5678 9012");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("personal_data");
  });

  it("redirects off-topic requests", () => {
    const result = checkGuardrails("Can you tell me a joke?");
    expect(result.triggered).toBe(true);
    expect(result.reason).toBe("off_topic");
  });

  it("allows normal loan related questions through", () => {
    const result = checkGuardrails("What documents do I need for a personal loan?");
    expect(result.triggered).toBe(false);
    expect(result.reply).toBeUndefined();
  });

  it("does not flag off-topic words used in a loan context", () => {
    const result = checkGuardrails("Can you write a joke about my loan eligibility?");
    expect(result.triggered).toBe(false);
  });
});
