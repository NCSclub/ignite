-- Run after setup.sql. Existing HTTPS submissions remain valid.
begin;
alter table public.ideathon_submissions
  drop constraint if exists ideathon_submissions_bmc_url_check,
  drop constraint if exists ideathon_submissions_presentation_url_check,
  add constraint ideathon_submissions_bmc_url_check
    check (length(trim(bmc_url)) > 0),
  add constraint ideathon_submissions_presentation_url_check
    check (length(trim(presentation_url)) > 0);

insert into storage.buckets (id, name, public, file_size_limit)
values ('ignite-projects', 'ignite-projects', false, 26214400) on conflict (id) do nothing;

drop policy if exists ignite_project_uploads on storage.objects;
create policy ignite_project_uploads on storage.objects
for insert to anon, authenticated
with check (
  bucket_id = 'ignite-projects'
  and name ~ '^[0-9a-f-]{36}/(bmc|presentation)-[a-zA-Z0-9._-]{1,150}$'
);
commit;
