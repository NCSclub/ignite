-- Create and auto-confirm the jury user in Supabase Authentication first.
begin;
do $$
declare
  reviewer uuid;
begin
  select id into strict reviewer from auth.users
    where email = 'numidiacomputersociety+ignitejury@gmail.com'
      and email_confirmed_at is not null and deleted_at is null;

  alter table public.ideathon_submissions enable row level security;
  grant select on public.ideathon_submissions to authenticated;
  drop policy if exists jury_read_projects on public.ideathon_submissions;
  execute format(
    'create policy jury_read_projects on public.ideathon_submissions
     for select to authenticated using ((select auth.uid()) = %L::uuid)', reviewer
  );

  drop policy if exists jury_read_files on storage.objects;
  execute format(
    'create policy jury_read_files on storage.objects for select to authenticated
     using ((select auth.uid()) = %L::uuid and bucket_id = ''ignite-projects''
       and exists (select 1 from public.ideathon_submissions as s
         where storage.objects.name in (s.bmc_url, s.presentation_url)))', reviewer
  );
end $$;
commit;
