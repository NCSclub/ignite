-- OWNER: Moufdi · BRANCH: feature/database
-- SUPABASE TABLE: registrations
-- HOW TO USE: Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Do it ONCE.
-- Column names must match what lib/registration.ts sends.

create table if not exists public.registrations (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  full_name     text not null check (char_length(full_name) between 2 and 100),
  email         text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  student_id    text not null check (char_length(student_id) between 1 and 50),
  major         text not null check (char_length(major) between 1 and 100),
  year_of_study text not null check (char_length(year_of_study) between 1 and 30)
);

-- SECURITY (Row Level Security):
-- The website's key is public (anyone can see it in the browser).
-- These rules mean that key can ONLY add a registration. It can NOT read, change or
-- delete anyone's data. Club organisers read the list from the Supabase dashboard.
alter table public.registrations enable row level security;

drop policy if exists "Anyone can register" on public.registrations;
create policy "Anyone can register"
  on public.registrations
  for insert
  to anon, authenticated
  with check (true);
