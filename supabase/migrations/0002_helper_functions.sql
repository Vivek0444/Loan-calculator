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
