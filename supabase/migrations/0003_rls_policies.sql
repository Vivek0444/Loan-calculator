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
