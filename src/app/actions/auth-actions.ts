"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clearStaffSession, setStaffSession } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/lib/supabase/types";

const signInSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  role: z.enum(["admin", "agent", "lender"]),
  lenderId: z.string().trim().optional().or(z.literal("")),
});

export interface StaffSignInResult {
  success: boolean;
  error?: string;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Mock staff sign-in. Finds or creates an `app_users` row keyed on a
 * deterministic mock Clerk id derived from the chosen name and role, then
 * issues a signed session cookie. See `src/lib/auth/session.ts` for the
 * plan to swap this for real Clerk sessions.
 */
export async function staffSignInAction(input: {
  name: string;
  role: AppRole;
  lenderId?: string;
}): Promise<StaffSignInResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (parsed.data.role === "lender" && !parsed.data.lenderId) {
    return { success: false, error: "Select the lender you represent" };
  }

  const clerkId = `mock-${slugify(parsed.data.name)}-${parsed.data.role}`;
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("app_users")
    .select("id, clerk_id, role, lender_id, name")
    .eq("clerk_id", clerkId)
    .maybeSingle();

  let appUserId = existing?.id;
  const lenderId = parsed.data.role === "lender" ? (parsed.data.lenderId ?? null) : null;

  if (!appUserId) {
    const { data: inserted, error } = await admin
      .from("app_users")
      .insert({
        clerk_id: clerkId,
        role: parsed.data.role,
        lender_id: lenderId,
        name: parsed.data.name,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return { success: false, error: "Could not sign you in. Please try again." };
    }
    appUserId = inserted.id;
  }

  await setStaffSession({
    appUserId,
    clerkId,
    role: parsed.data.role,
    lenderId,
    name: parsed.data.name,
  });

  if (parsed.data.role === "lender") {
    redirect("/lender");
  }
  redirect("/dashboard");
}

export async function staffSignOutAction(): Promise<void> {
  await clearStaffSession();
  redirect("/sign-in");
}
