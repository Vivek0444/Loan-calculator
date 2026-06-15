import "server-only";

import { createHmac } from "crypto";

/**
 * One-way HMAC of an E.164 mobile number, used only to detect duplicate
 * leads. The raw number cannot be recovered from this hash.
 */
export function hashMobile(e164: string): string {
  const secret = process.env.MOBILE_HASH_SECRET ?? "loanpilot-dev-secret";
  return createHmac("sha256", secret).update(e164).digest("hex");
}
