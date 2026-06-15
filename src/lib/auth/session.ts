import "server-only";

import { createHmac } from "crypto";
import { cookies } from "next/headers";
import type { AppRole } from "@/lib/supabase/types";

export const STAFF_SESSION_COOKIE = "lp_staff_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

export interface StaffSession {
  appUserId: string;
  clerkId: string;
  role: AppRole;
  lenderId: string | null;
  name: string;
}

function getSessionSecret(): string {
  return process.env.AUTH_SECRET ?? "loanpilot-dev-auth-secret";
}

function signSession(session: StaffSession): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

function readSessionToken(token: string): StaffSession | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }
  const expectedSignature = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  if (signature !== expectedSignature) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as StaffSession;
  } catch {
    return null;
  }
}

/**
 * Mock staff auth. The spec calls for Clerk-based roles for the staff CRM
 * and lender portal; until real Clerk keys are configured (see
 * `.env.example`), staff sign in with a name/role picker on `/sign-in` and
 * get a signed, httpOnly session cookie carrying their `app_users` row and
 * role - the same shape a real Clerk session would resolve to via
 * `app_users.clerk_id`.
 */
export async function setStaffSession(session: StaffSession): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(STAFF_SESSION_COOKIE, signSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
}

export async function clearStaffSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(STAFF_SESSION_COOKIE);
}

export async function getStaffSession(): Promise<StaffSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STAFF_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return readSessionToken(token);
}
