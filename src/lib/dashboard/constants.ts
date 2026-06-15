import type { LeadStatus } from "@/lib/supabase/types";

export const LEAD_STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "interested",
  "applied",
  "approved",
  "disbursed",
  "rejected",
];
