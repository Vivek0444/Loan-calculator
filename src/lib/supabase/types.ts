/**
 * Hand-written mirror of supabase/migrations/0001_init_schema.sql.
 *
 * TODO: once a real Supabase project exists, replace this file with
 * generated types: `supabase gen types typescript --linked > src/lib/supabase/types.ts`
 * Keep the shape compatible with `createClient<Database>()`.
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type LenderType = "bank" | "nbfc";

export type LeadStatus =
  | "new"
  | "contacted"
  | "interested"
  | "applied"
  | "approved"
  | "disbursed"
  | "rejected";

export type ActivityType = "note" | "call" | "status_change" | "whatsapp" | "email";

export type AppRole = "admin" | "agent" | "lender";

export type DocumentStatus = "pending" | "verified" | "rejected";

export interface Database {
  public: {
    Tables: {
      lenders: {
        Row: {
          id: string;
          name: string;
          type: LenderType;
          logo_url: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: LenderType;
          logo_url?: string | null;
          active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lenders"]["Insert"]>;
        Relationships: [];
      };
      lender_products: {
        Row: {
          id: string;
          lender_id: string;
          product_type: string;
          min_amount: number;
          max_amount: number;
          min_interest: number;
          max_interest: number;
          processing_fee_pct: number;
          min_credit_score: number | null;
          min_income: number | null;
          max_foir: number | null;
          typical_approval_days: number | null;
          required_docs: Json;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          lender_id: string;
          product_type: string;
          min_amount: number;
          max_amount: number;
          min_interest: number;
          max_interest: number;
          processing_fee_pct?: number;
          min_credit_score?: number | null;
          min_income?: number | null;
          max_foir?: number | null;
          typical_approval_days?: number | null;
          required_docs?: Json;
          active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lender_products"]["Insert"]>;
        Relationships: [];
      };
      app_users: {
        Row: {
          id: string;
          clerk_id: string;
          role: AppRole;
          lender_id: string | null;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          clerk_id: string;
          role: AppRole;
          lender_id?: string | null;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["app_users"]["Insert"]>;
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          full_name: string;
          mobile_masked: string;
          mobile_hash: string;
          email: string | null;
          city: string | null;
          status: LeadStatus;
          source: string;
          assigned_to: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          mobile_masked: string;
          mobile_hash: string;
          email?: string | null;
          city?: string | null;
          status?: LeadStatus;
          source?: string;
          assigned_to?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [];
      };
      lead_profiles: {
        Row: {
          id: string;
          lead_id: string;
          loan_type: string;
          profile: Json;
          employment: Json;
          financials: Json;
          credit: Json;
          banking: Json;
          requirements: Json;
          doc_readiness: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          loan_type: string;
          profile?: Json;
          employment?: Json;
          financials?: Json;
          credit?: Json;
          banking?: Json;
          requirements?: Json;
          doc_readiness?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lead_profiles"]["Insert"]>;
        Relationships: [];
      };
      eligibility_results: {
        Row: {
          id: string;
          lead_id: string;
          score: number;
          approval_band: string;
          approval_pct_low: number;
          approval_pct_high: number;
          dti: number;
          financial_health_score: number;
          risk_score: number;
          suggested_amount: number;
          suggested_emi: number;
          suggested_tenure_months: number;
          factors: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          score: number;
          approval_band: string;
          approval_pct_low: number;
          approval_pct_high: number;
          dti: number;
          financial_health_score: number;
          risk_score: number;
          suggested_amount: number;
          suggested_emi: number;
          suggested_tenure_months: number;
          factors?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["eligibility_results"]["Insert"]>;
        Relationships: [];
      };
      lender_offers: {
        Row: {
          id: string;
          lead_id: string;
          lender_product_id: string;
          approval_chance: string;
          interest_rate: number;
          processing_fee: number;
          expected_days: number;
          badges: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          lender_product_id: string;
          approval_chance: string;
          interest_rate: number;
          processing_fee: number;
          expected_days: number;
          badges?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lender_offers"]["Insert"]>;
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          lead_id: string;
          kind: string;
          storage_path: string;
          size_bytes: number;
          status: DocumentStatus;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          kind: string;
          storage_path: string;
          size_bytes: number;
          status?: DocumentStatus;
          uploaded_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>;
        Relationships: [];
      };
      consents: {
        Row: {
          id: string;
          lead_id: string;
          purpose: string;
          policy_version: string;
          granted: boolean;
          ip: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          purpose: string;
          policy_version: string;
          granted: boolean;
          ip?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      activities: {
        Row: {
          id: string;
          lead_id: string;
          type: ActivityType;
          body: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          type: ActivityType;
          body?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activities"]["Insert"]>;
        Relationships: [];
      };
      reminders: {
        Row: {
          id: string;
          lead_id: string;
          due_at: string;
          note: string | null;
          done: boolean;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          lead_id: string;
          due_at: string;
          note?: string | null;
          done?: boolean;
          created_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["reminders"]["Insert"]>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor: string;
          action: string;
          entity: string;
          entity_id: string | null;
          meta: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor: string;
          action: string;
          entity: string;
          entity_id?: string | null;
          meta?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
