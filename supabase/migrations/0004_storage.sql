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
