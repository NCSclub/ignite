-- Run once in the Supabase SQL editor. Only organizers with database access can read entries.
begin;
create table public.ideathon_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_at timestamptz not null default now(),
  team_name text not null check (length(trim(team_name)) between 1 and 100),
  theme text not null check (length(trim(theme)) between 1 and 200),
  figma_url varchar(4096) not null check (figma_url ~ '^https://([a-zA-Z0-9-]+\.)*figma\.com/[^[:space:]]+$'),
  bmc_url varchar(4096) not null check (bmc_url ~ '^https://[^[:space:]]+$'),
  presentation_url varchar(4096) not null check (presentation_url ~ '^https://[^[:space:]]+$')
);
alter table public.ideathon_submissions enable row level security;
revoke all on public.ideathon_submissions from public, anon, authenticated;
grant insert (team_name, theme, figma_url, bmc_url, presentation_url)
  on public.ideathon_submissions to anon, authenticated;
create policy submit_project on public.ideathon_submissions
  for insert to anon, authenticated with check (true);
commit;
