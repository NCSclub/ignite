-- OWNER: Fadi · BRANCH: fadi
-- SUPABASE TABLE: registrations
-- HOW TO USE: Supabase dashboard → SQL Editor → New query → paste this whole file → Run.
-- Safe to run again: it only adds what is missing, it never deletes data.
-- Column names must match what lib/registration.ts sends (see types/registration.ts).

create table if not exists public.registrations (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  full_name     text not null,
  email         text not null,
  phone         text not null,
  university    text not null,
  student_id    text not null,
  major         text not null,
  year_of_study text not null,
  discord       text
);

-- If the table was created by an older version of this file, add the new columns.
alter table public.registrations add column if not exists phone      text;
alter table public.registrations add column if not exists university text;
alter table public.registrations add column if not exists discord    text;

-- RULES ON THE DATA (the database refuses bad rows even if the website has a bug).
-- Dropped and re-created so this file can be run again after a change.
alter table public.registrations drop constraint if exists registrations_full_name_check;
alter table public.registrations drop constraint if exists registrations_email_check;
alter table public.registrations drop constraint if exists registrations_email_key;
alter table public.registrations drop constraint if exists registrations_phone_check;
alter table public.registrations drop constraint if exists registrations_university_check;
alter table public.registrations drop constraint if exists registrations_student_id_check;
alter table public.registrations drop constraint if exists registrations_major_check;
alter table public.registrations drop constraint if exists registrations_year_of_study_check;
alter table public.registrations drop constraint if exists registrations_discord_check;

alter table public.registrations
  add constraint registrations_full_name_check     check (char_length(full_name) between 2 and 100),
  add constraint registrations_email_check         check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  -- digits, spaces, +, - and () only; 8 to 20 characters (e.g. 0555 12 34 56 or +213 555 12 34 56)
  add constraint registrations_phone_check         check (phone ~ '^\+?[0-9 ()-]{8,20}$'),
  add constraint registrations_university_check    check (char_length(university) between 2 and 150),
  add constraint registrations_student_id_check    check (char_length(student_id) between 1 and 50),
  add constraint registrations_major_check         check (char_length(major) between 1 and 100),
  add constraint registrations_year_of_study_check check (char_length(year_of_study) between 1 and 30),
  add constraint registrations_discord_check       check (discord is null or char_length(discord) between 2 and 50);

-- One registration per email, whatever the capitals (Ali@X.com = ali@x.com).
-- If someone registers twice, Supabase returns error code "23505".
create unique index if not exists registrations_email_unique on public.registrations (lower(email));

-- SECURITY (Row Level Security):
-- The website's key is public (anyone can see it in the browser).
-- These rules mean that key can ONLY add a registration. It can NOT read, change or
-- delete anyone's data. Club organisers read the list from the Supabase dashboard.
alter table public.registrations enable row level security;

grant insert on public.registrations to anon, authenticated;

drop policy if exists "Anyone can register" on public.registrations;
create policy "Anyone can register"
  on public.registrations
  for insert
  to anon, authenticated
  with check (true);
