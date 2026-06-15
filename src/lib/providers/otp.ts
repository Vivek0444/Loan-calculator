import "server-only";

import { createHmac, randomInt } from "crypto";

const OTP_COOKIE_NAME = "lp_otp";
const OTP_TTL_SECONDS = 5 * 60;

interface OtpChallenge {
  mobile: string;
  otpHash: string;
  expiresAt: number;
}

function getOtpSecret(): string {
  return process.env.OTP_SECRET ?? "loanpilot-dev-otp-secret";
}

function signOtpChallenge(challenge: OtpChallenge): string {
  const payload = Buffer.from(JSON.stringify(challenge)).toString("base64url");
  const signature = createHmac("sha256", getOtpSecret()).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

function readOtpChallenge(token: string): OtpChallenge | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }
  const expectedSignature = createHmac("sha256", getOtpSecret()).update(payload).digest("hex");
  if (signature !== expectedSignature) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as OtpChallenge;
  } catch {
    return null;
  }
}

function hashOtp(mobile: string, otp: string): string {
  return createHmac("sha256", getOtpSecret()).update(`${mobile}:${otp}`).digest("hex");
}

/**
 * Mock OTP provider. In a real deployment this would call a DLT registered
 * SMS gateway; here it generates a 6-digit code, signs it into a short-lived
 * cookie token, and "sends" it by returning it in `devOtp` (only outside of
 * production) so the flow can be tested without a real SMS provider.
 */
export function generateOtpChallenge(mobile: string): { token: string; devOtp?: string } {
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const challenge: OtpChallenge = {
    mobile,
    otpHash: hashOtp(mobile, otp),
    expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
  };
  const token = signOtpChallenge(challenge);

  if (process.env.NODE_ENV !== "production") {
    console.info(`[mock OTP] ${mobile} -> ${otp}`);
    return { token, devOtp: otp };
  }

  return { token };
}

export type OtpVerificationResult = "valid" | "expired" | "invalid";

export function verifyOtpChallenge(
  token: string | undefined,
  mobile: string,
  otp: string,
): OtpVerificationResult {
  if (!token) {
    return "invalid";
  }
  const challenge = readOtpChallenge(token);
  if (!challenge || challenge.mobile !== mobile) {
    return "invalid";
  }
  if (Date.now() > challenge.expiresAt) {
    return "expired";
  }
  if (challenge.otpHash !== hashOtp(mobile, otp)) {
    return "invalid";
  }
  return "valid";
}

export const OTP_COOKIE = {
  name: OTP_COOKIE_NAME,
  maxAge: OTP_TTL_SECONDS,
};
