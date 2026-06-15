-- LoanPilot AI - initial schema
-- Tables, enums, indexes and updated_at triggers.
-- RLS is enabled and policies are defined in 0003_rls_policies.sql.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type lender_type as enum ('bank', 'nbfc');

create type lead_status as enum (
  'new',
  'contacted',
  'interested',
  'applied',
  'approved',
  'disbursed',
  'rejected'
);

create type activity_type as enum ('note', 'call', 'status_change', 'whatsapp', 'email');

create type app_role as enum ('admin', 'agent', 'lender');

create type document_status as enum ('pending', 'verified', 'rejected');

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Master data
-- ---------------------------------------------------------------------------

create table lenders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type lender_type not null,
  logo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table lender_products (
  id uuid primary key default gen_random_uuid(),
  lender_id uuid not null references lenders (id) on delete cascade,
  product_type text not null,
  min_amount numeric(14, 2) not null,
  max_amount numeric(14, 2) not null,
  min_interest numeric(5, 2) not null,
  max_interest numeric(5, 2) not null,
  processing_fee_pct numeric(5, 2) not null default 0,
  min_credit_score integer,
  min_income numeric(14, 2),
  max_foir numeric(4, 3),
  typical_approval_days integer,
  required_docs jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index lender_products_lender_id_idx on lender_products (lender_id);
create index lender_products_product_type_idx on lender_products (product_type) where active;

-- ---------------------------------------------------------------------------
-- Staff and lender portal users (mapped to Clerk accounts)
-- ---------------------------------------------------------------------------

create table app_users (
  id uuid primary key default gen_random_uuid(),
  clerk_id text not null unique,
  role app_role not null,
  lender_id uuid references lenders (id) on delete set null,
  name text not null,
  created_at timestamptz not null default now()
);

create index app_users_lender_id_idx on app_users (lender_id);

-- ---------------------------------------------------------------------------
-- Borrower journey
-- ---------------------------------------------------------------------------

create table leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  -- Display-safe masked mobile, e.g. "+91 98XXXXXX10". The raw number is
  -- never stored. mobile_hash is a one-way HMAC used for dedup only.
  mobile_masked text not null,
  mobile_hash text not null,
  email text,
  city text,
  status lead_status not null default 'new',
  source text not null default 'web',
  assigned_to uuid references app_users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_mobile_hash_idx on leads (mobile_hash);
create index leads_status_idx on leads (status);
create index leads_assigned_to_idx on leads (assigned_to);
create index leads_created_at_idx on leads (created_at desc);

create trigger leads_set_updated_at
  before update on leads
  for each row
  execute function set_updated_at();

create table lead_profiles (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  loan_type text not null,
  -- Structured wizard answers. Keep PII inside these jsonb blobs minimal:
  -- never include a raw Aadhaar number or full PAN.
  profile jsonb not null default '{}'::jsonb,
  employment jsonb not null default '{}'::jsonb,
  financials jsonb not null default '{}'::jsonb,
  credit jsonb not null default '{}'::jsonb,
  banking jsonb not null default '{}'::jsonb,
  requirements jsonb not null default '{}'::jsonb,
  doc_readiness jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index lead_profiles_lead_id_idx on lead_profiles (lead_id);

create table eligibility_results (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  score integer not null,
  approval_band text not null,
  approval_pct_low integer not null,
  approval_pct_high integer not null,
  dti numeric(5, 4) not null,
  financial_health_score integer not null,
  risk_score integer not null,
  suggested_amount numeric(14, 2) not null,
  suggested_emi numeric(12, 2) not null,
  suggested_tenure_months integer not null,
  -- { helps: string[], improve: string[] } in plain language, also fed to the
  -- AI chat advisor as grounding context.
  factors jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index eligibility_results_lead_id_idx on eligibility_results (lead_id);

create table lender_offers (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  lender_product_id uuid not null references lender_products (id) on delete cascade,
  approval_chance text not null,
  interest_rate numeric(5, 2) not null,
  processing_fee numeric(14, 2) not null,
  expected_days integer not null,
  badges jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index lender_offers_lead_id_idx on lender_offers (lead_id);
create index lender_offers_lender_product_id_idx on lender_offers (lender_product_id);

-- ---------------------------------------------------------------------------
-- Documents (metadata only; files live in Supabase Storage)
-- ---------------------------------------------------------------------------

create table documents (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  kind text not null,
  storage_path text not null,
  size_bytes bigint not null,
  status document_status not null default 'pending',
  uploaded_at timestamptz not null default now()
);

create index documents_lead_id_idx on documents (lead_id);

-- ---------------------------------------------------------------------------
-- Compliance and CRM
-- ---------------------------------------------------------------------------

-- Append-only consent ledger. No update or delete policy is ever defined.
create table consents (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  purpose text not null,
  policy_version text not null,
  granted boolean not null,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index consents_lead_id_idx on consents (lead_id);

create table activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  type activity_type not null,
  body text,
  created_by uuid references app_users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index activities_lead_id_idx on activities (lead_id);

create table reminders (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  due_at timestamptz not null,
  note text,
  done boolean not null default false,
  created_by uuid references app_users (id) on delete set null
);

create index reminders_lead_id_idx on reminders (lead_id);
create index reminders_due_at_idx on reminders (due_at) where not done;

-- Append-only audit log of staff actions. No update or delete policy is
-- ever defined.
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  entity text not null,
  entity_id uuid,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_entity_idx on audit_logs (entity, entity_id);
create index audit_logs_created_at_idx on audit_logs (created_at desc);
