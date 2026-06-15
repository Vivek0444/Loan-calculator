-- ============================================================
-- LoanPilot AI - combined setup (migrations 0001-0004 + seed)
-- Paste this entire file into the Supabase Dashboard SQL Editor
-- (Project > SQL Editor > New query) and click Run.
-- ============================================================

-- ---- supabase/migrations/0001_init_schema.sql ----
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


-- ---- supabase/migrations/0002_helper_functions.sql ----
-- LoanPilot AI - RLS helper functions
--
-- Staff and lenders authenticate with Clerk. Configure Clerk as a Supabase
-- Third-Party Auth provider so that requests made with a Clerk session
-- token are seen by Postgres as `authenticated`, with `auth.jwt() ->> 'sub'`
-- set to the Clerk user id. These helpers map that id to an app_users row
-- so RLS policies can branch on role and (for lenders) their lender_id.
--
-- Borrower-facing writes (the wizard) never go through PostgREST with these
-- roles: they go through Server Actions using the service role key, which
-- bypasses RLS, after server-side Zod validation.

create schema if not exists private;

create or replace function private.current_app_role()
returns app_role
language sql
security definer
stable
set search_path = public
as $$
  select role
  from app_users
  where clerk_id = (auth.jwt() ->> 'sub')
  limit 1;
$$;

create or replace function private.current_lender_id()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select lender_id
  from app_users
  where clerk_id = (auth.jwt() ->> 'sub')
  limit 1;
$$;

create or replace function private.is_staff()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select private.current_app_role() in ('admin', 'agent');
$$;

create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select private.current_app_role() = 'admin';
$$;

create or replace function private.is_lender()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select private.current_app_role() = 'lender';
$$;

-- True when the given lead has a lender_offer for a product owned by the
-- caller's lender. Used to scope the lender portal to assigned leads only.
create or replace function private.lead_visible_to_current_lender(p_lead_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from lender_offers lo
    join lender_products lp on lp.id = lo.lender_product_id
    where lo.lead_id = p_lead_id
      and lp.lender_id = private.current_lender_id()
  );
$$;


-- ---- supabase/migrations/0003_rls_policies.sql ----
-- LoanPilot AI - Row Level Security policies
--
-- Every table has RLS enabled and NO table is readable by default. Only
-- `admin` and `agent` app_users (staff) and `lender` app_users (lender
-- portal, scoped to their own leads via lender_offers) can read or write
-- through PostgREST. Borrowers have no direct table access: the wizard
-- writes happen via Server Actions using the service role key (which
-- bypasses RLS) after server-side Zod validation.
--
-- consents and audit_logs are append-only: no update or delete policy is
-- ever defined for them.

-- ---------------------------------------------------------------------------
-- lenders
-- ---------------------------------------------------------------------------

alter table lenders enable row level security;

create policy "lenders_select" on lenders
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and id = private.current_lender_id())
  );

create policy "lenders_insert" on lenders
  for insert to authenticated
  with check (private.is_admin());

create policy "lenders_update" on lenders
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "lenders_delete" on lenders
  for delete to authenticated
  using (private.is_admin());

-- ---------------------------------------------------------------------------
-- lender_products
-- ---------------------------------------------------------------------------

alter table lender_products enable row level security;

create policy "lender_products_select" on lender_products
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and lender_id = private.current_lender_id())
  );

create policy "lender_products_insert" on lender_products
  for insert to authenticated
  with check (private.is_admin());

create policy "lender_products_update" on lender_products
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "lender_products_delete" on lender_products
  for delete to authenticated
  using (private.is_admin());

-- ---------------------------------------------------------------------------
-- app_users
-- ---------------------------------------------------------------------------

alter table app_users enable row level security;

create policy "app_users_select" on app_users
  for select to authenticated
  using (
    private.is_admin()
    or clerk_id = (auth.jwt() ->> 'sub')
  );

create policy "app_users_insert" on app_users
  for insert to authenticated
  with check (private.is_admin());

create policy "app_users_update" on app_users
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "app_users_delete" on app_users
  for delete to authenticated
  using (private.is_admin());

-- ---------------------------------------------------------------------------
-- leads
-- ---------------------------------------------------------------------------

alter table leads enable row level security;

create policy "leads_select" on leads
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and private.lead_visible_to_current_lender(id))
  );

create policy "leads_insert" on leads
  for insert to authenticated
  with check (private.is_staff());

create policy "leads_update" on leads
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- lead_profiles
-- ---------------------------------------------------------------------------

alter table lead_profiles enable row level security;

create policy "lead_profiles_select" on lead_profiles
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and private.lead_visible_to_current_lender(lead_id))
  );

create policy "lead_profiles_insert" on lead_profiles
  for insert to authenticated
  with check (private.is_staff());

create policy "lead_profiles_update" on lead_profiles
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- eligibility_results
-- ---------------------------------------------------------------------------

alter table eligibility_results enable row level security;

create policy "eligibility_results_select" on eligibility_results
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and private.lead_visible_to_current_lender(lead_id))
  );

create policy "eligibility_results_insert" on eligibility_results
  for insert to authenticated
  with check (private.is_staff());

create policy "eligibility_results_update" on eligibility_results
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- lender_offers
-- ---------------------------------------------------------------------------

alter table lender_offers enable row level security;

create policy "lender_offers_select" on lender_offers
  for select to authenticated
  using (
    private.is_staff()
    or (
      private.is_lender()
      and exists (
        select 1 from lender_products lp
        where lp.id = lender_offers.lender_product_id
          and lp.lender_id = private.current_lender_id()
      )
    )
  );

create policy "lender_offers_insert" on lender_offers
  for insert to authenticated
  with check (private.is_staff());

create policy "lender_offers_update" on lender_offers
  for update to authenticated
  using (
    private.is_staff()
    or (
      private.is_lender()
      and exists (
        select 1 from lender_products lp
        where lp.id = lender_offers.lender_product_id
          and lp.lender_id = private.current_lender_id()
      )
    )
  )
  with check (
    private.is_staff()
    or (
      private.is_lender()
      and exists (
        select 1 from lender_products lp
        where lp.id = lender_offers.lender_product_id
          and lp.lender_id = private.current_lender_id()
      )
    )
  );

-- ---------------------------------------------------------------------------
-- documents
-- ---------------------------------------------------------------------------

alter table documents enable row level security;

create policy "documents_select" on documents
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and private.lead_visible_to_current_lender(lead_id))
  );

create policy "documents_insert" on documents
  for insert to authenticated
  with check (private.is_staff());

create policy "documents_update" on documents
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- consents (append-only)
-- ---------------------------------------------------------------------------

alter table consents enable row level security;

create policy "consents_select" on consents
  for select to authenticated
  using (private.is_staff());

create policy "consents_insert" on consents
  for insert to authenticated
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- activities
-- ---------------------------------------------------------------------------

alter table activities enable row level security;

create policy "activities_select" on activities
  for select to authenticated
  using (
    private.is_staff()
    or (private.is_lender() and private.lead_visible_to_current_lender(lead_id))
  );

create policy "activities_insert" on activities
  for insert to authenticated
  with check (private.is_staff());

create policy "activities_update" on activities
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

-- ---------------------------------------------------------------------------
-- reminders
-- ---------------------------------------------------------------------------

alter table reminders enable row level security;

create policy "reminders_select" on reminders
  for select to authenticated
  using (private.is_staff());

create policy "reminders_insert" on reminders
  for insert to authenticated
  with check (private.is_staff());

create policy "reminders_update" on reminders
  for update to authenticated
  using (private.is_staff())
  with check (private.is_staff());

create policy "reminders_delete" on reminders
  for delete to authenticated
  using (private.is_staff());

-- ---------------------------------------------------------------------------
-- audit_logs (append-only)
-- ---------------------------------------------------------------------------

alter table audit_logs enable row level security;

create policy "audit_logs_select" on audit_logs
  for select to authenticated
  using (private.is_admin());

create policy "audit_logs_insert" on audit_logs
  for insert to authenticated
  with check (private.is_staff());


-- ---- supabase/migrations/0004_storage.sql ----
-- LoanPilot AI - document storage bucket
--
-- Private bucket for borrower-uploaded documents (KYC, income proof, etc.).
-- Objects are stored at `{lead_id}/{filename}`, matching the `lead_id`
-- column on the `documents` table. Borrower-facing uploads happen via
-- Server Actions using the service role key (which bypasses storage RLS),
-- mirroring the rest of the app. The policies below scope direct/staff and
-- lender-portal access the same way as the `documents` table policies in
-- 0003_rls_policies.sql.

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "documents_storage_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and (
      private.is_staff()
      or (
        private.is_lender()
        and private.lead_visible_to_current_lender(((storage.foldername(name))[1])::uuid)
      )
    )
  );

create policy "documents_storage_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents' and private.is_staff());

create policy "documents_storage_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'documents' and private.is_staff())
  with check (bucket_id = 'documents' and private.is_staff());

create policy "documents_storage_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents' and private.is_staff());


-- ---- supabase/seed.sql ----
-- LoanPilot AI - sample lenders and products for local development.
--
-- These are fictional placeholder partners used to exercise the matching
-- engine end to end. They do not represent real partnership agreements.
-- Replace with real lender data once DSA / partnership agreements exist.

insert into lenders (id, name, type, logo_url, active) values
  ('11111111-1111-1111-1111-111111111101', 'Horizon National Bank', 'bank', '/lenders/horizon-national-bank.svg', true),
  ('11111111-1111-1111-1111-111111111102', 'Suvidha Bank', 'bank', '/lenders/suvidha-bank.svg', true),
  ('11111111-1111-1111-1111-111111111103', 'Bharat Trust Bank', 'bank', '/lenders/bharat-trust-bank.svg', true),
  ('11111111-1111-1111-1111-111111111104', 'QuickCred NBFC', 'nbfc', '/lenders/quickcred-nbfc.svg', true),
  ('11111111-1111-1111-1111-111111111105', 'Sahayata Finance', 'nbfc', '/lenders/sahayata-finance.svg', true),
  ('11111111-1111-1111-1111-111111111106', 'Vriddhi Capital', 'nbfc', '/lenders/vriddhi-capital.svg', true);

-- ---------------------------------------------------------------------------
-- Personal loans
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'personal', 50000, 1500000, 10.50, 16.00,
    1.50, 700, 25000, 0.50, 2,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true),

  ('11111111-1111-1111-1111-111111111102', 'personal', 50000, 2000000, 10.99, 18.00,
    2.00, 680, 20000, 0.55, 3,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true),

  ('11111111-1111-1111-1111-111111111104', 'personal', 25000, 500000, 13.00, 24.00,
    2.50, 600, 15000, 0.60, 1,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)"]', true);

-- ---------------------------------------------------------------------------
-- Home loans
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'home', 500000, 50000000, 8.40, 10.50,
    0.50, 700, 30000, 0.50, 10,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Bank statements (6 months)", "Property documents"]', true),

  ('11111111-1111-1111-1111-111111111103', 'home', 500000, 75000000, 8.25, 10.75,
    0.35, 650, 25000, 0.55, 12,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Bank statements (6 months)", "Property documents"]', true);

-- ---------------------------------------------------------------------------
-- Business / MSME / working capital
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111105', 'business', 100000, 5000000, 14.00, 22.00,
    2.00, 650, null, 0.55, 4,
    '["PAN", "GST returns", "Bank statements (6 months)", "ITR (2 years)"]', true),

  ('11111111-1111-1111-1111-111111111106', 'working_capital', 200000, 10000000, 13.50, 20.00,
    1.75, 650, null, 0.55, 5,
    '["PAN", "GST returns", "Bank statements (12 months)"]', true),

  ('11111111-1111-1111-1111-111111111104', 'msme', 100000, 2000000, 15.00, 23.00,
    2.25, 600, null, 0.60, 3,
    '["PAN", "GST returns", "Bank statements (6 months)"]', true);

-- ---------------------------------------------------------------------------
-- Education
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111102', 'education', 100000, 4000000, 9.50, 13.50,
    1.00, null, null, 0.50, 7,
    '["PAN", "Aadhaar availability", "Admission letter", "Co-applicant income proof"]', true);

-- ---------------------------------------------------------------------------
-- Vehicle / car
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111103', 'car', 100000, 3000000, 9.00, 13.00,
    1.00, 650, 20000, 0.55, 3,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true);

-- ---------------------------------------------------------------------------
-- Gold loan
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111106', 'gold', 10000, 2500000, 9.50, 16.00,
    1.00, null, null, null, 1,
    '["PAN", "Aadhaar availability"]', true);

-- ---------------------------------------------------------------------------
-- Loan against property
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'loan_against_property', 500000, 30000000, 9.50, 12.50,
    0.75, 700, 40000, 0.55, 10,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Property documents", "Bank statements (6 months)"]', true);


