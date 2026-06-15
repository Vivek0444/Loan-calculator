import { parsePhoneNumberFromString } from "libphonenumber-js";

/**
 * Parses and validates an Indian mobile number, returning it in E.164 form
 * (e.g. "+919812345610"). Returns null if the number is not a valid Indian
 * mobile number.
 */
export function normalizeIndianMobile(input: string): string | null {
  const phone = parsePhoneNumberFromString(input, "IN");
  if (!phone || !phone.isValid() || phone.country !== "IN") {
    return null;
  }
  return phone.number;
}

/**
 * Masks an E.164 mobile number for display/storage, e.g.
 * "+919812345610" -> "+91 98XXXXXX10". The raw number is never stored.
 */
export function maskMobile(e164: string): string {
  const digits = e164.replace("+91", "");
  if (digits.length !== 10) {
    return e164;
  }
  return `+91 ${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`;
}
