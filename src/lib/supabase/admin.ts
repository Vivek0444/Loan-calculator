import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { getSupabaseServiceRoleKey, getSupabaseUrl } from "./env";

/**
 * Service-role client. Bypasses Row Level Security entirely.
 *
 * Use ONLY from trusted server code (Server Actions, route handlers) for
 * borrower-facing writes that must succeed before the borrower has any
 * staff/lender identity - e.g. creating a lead and writing the consent
 * ledger entry during the wizard. Every write made with this client must be
 * preceded by server-side Zod validation.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
