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
  discord       text,
  is_registrations_open boolean not null default true
);

-- If the table was created by an older version of this file, add the new columns.
alter table public.registrations add column if not exists phone      text;
alter table public.registrations add column if not exists university text;
alter table public.registrations add column if not exists discord    text;
-- Team (empty when the person registers alone). Every member writes the same team name.
alter table public.registrations add column if not exists team_name    text;
alter table public.registrations add column if not exists team_members text;
-- Toggle to open/close registrations (default: true = open)
alter table public.registrations add column if not exists is_registrations_open boolean not null default true;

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
alter table public.registrations drop constraint if exists registrations_team_name_check;
alter table public.registrations drop constraint if exists registrations_team_members_check;

alter table public.registrations
  add constraint registrations_full_name_check     check (char_length(full_name) between 2 and 100),
  add constraint registrations_email_check         check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  -- digits, spaces, +, - and () only; 8 to 20 characters (e.g. 0555 12 34 56 or +213 555 12 34 56)
  add constraint registrations_phone_check         check (phone ~ '^\+?[0-9 ()-]{8,20}$'),
  add constraint registrations_university_check    check (char_length(university) between 2 and 150),
  add constraint registrations_student_id_check    check (char_length(student_id) between 1 and 50),
  add constraint registrations_major_check         check (char_length(major) between 1 and 100),
  add constraint registrations_year_of_study_check check (char_length(year_of_study) between 1 and 30),
  add constraint registrations_discord_check       check (discord is null or char_length(discord) between 2 and 50),
  add constraint registrations_team_name_check     check (team_name is null or char_length(team_name) between 2 and 60),
  -- Max 3 teammates' names (+ the person registering = 4), separated by commas.
  add constraint registrations_team_members_check  check (team_members is null or (char_length(team_members) between 2 and 320
                                                          and array_length(string_to_array(team_members, ','), 1) <= 3));

-- TEAMS: 4 people max. A 5th person registering with the same team name (whatever the capitals
-- or spaces) is refused with the message "team_full".
create or replace function public.check_team_size()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.team_name is null then
    return new;
  end if;
  -- Two people joining the same team at the same second wait for each other (no 5th sneaks in).
  perform pg_advisory_xact_lock(hashtext(lower(btrim(new.team_name))));
  if (select count(*) from public.registrations
      where lower(btrim(team_name)) = lower(btrim(new.team_name))
        and id is distinct from new.id) >= 4 then
    raise exception 'team_full' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists registrations_team_max_4 on public.registrations;
create trigger registrations_team_max_4
  before insert or update of team_name on public.registrations
  for each row execute function public.check_team_size();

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
  with check (is_registrations_open = true);
>>>>>>> b0f965f1d02665cd43671652e7860ff28b0655a2


-- =====================================================================================
-- ORGANIZERS (who can open the /dashboard page)
-- Add an organizer:    insert into public.admins (email) values ('name@gmail.com') on conflict do nothing;
-- Remove an organizer: delete from public.admins where email = 'name@gmail.com';
-- Nobody can read this table from the website. Only the dashboard's checks below use it.
-- =====================================================================================
create table if not exists public.admins (
  email      text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Personal organizer emails are added directly in the Supabase SQL editor (not written here, the repo is shared).
insert into public.admins (email) values ('numidiacomputersociety@gmail.com') on conflict do nothing;

-- true when the person logged in to the dashboard is an organizer.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Lets the dashboard login screen say "this email is not an organizer" before sending a login link.
create or replace function public.is_admin_email(check_email text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where email = lower(trim(check_email)));
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin_email(text) from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_admin_email(text) to anon, authenticated;

-- Organizers can READ the registrations (from the dashboard). Nobody else can.
grant select on public.registrations to authenticated;
drop policy if exists "Organizers can read registrations" on public.registrations;
create policy "Organizers can read registrations"
  on public.registrations
  for select
  to authenticated
  using (public.is_admin());

-- ADMIN TOOLS (dashboard): check-in on the day, private notes, fix a typo, remove a duplicate.
-- Only organizers can change or delete; the team limit above also applies when they move someone.
alter table public.registrations add column if not exists checked_in_at timestamptz;
alter table public.registrations add column if not exists notes text;
alter table public.registrations drop constraint if exists registrations_notes_check;
alter table public.registrations add constraint registrations_notes_check check (notes is null or char_length(notes) <= 1000);

grant update, delete on public.registrations to authenticated;
drop policy if exists "Organizers can edit registrations" on public.registrations;
create policy "Organizers can edit registrations"
  on public.registrations
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
drop policy if exists "Organizers can delete registrations" on public.registrations;
create policy "Organizers can delete registrations"
  on public.registrations
  for delete
  to authenticated
  using (public.is_admin());


-- =====================================================================================
-- PROJECT SUBMISSIONS (the /submit page): one per team, sent by a REGISTERED team lead.
-- =====================================================================================
create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  team_name     text not null check (char_length(team_name) between 2 and 60),
  lead_email    text not null check (lead_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(lead_email) <= 254),
  members       text not null check (char_length(members) between 2 and 500),
  project_title text not null check (char_length(project_title) between 2 and 100),
  description   text not null check (char_length(description) between 10 and 2000),
  repo_url      text not null check (repo_url ~* '^https?://[^\s]+$' and char_length(repo_url) <= 300),
  demo_url      text check (demo_url is null or (demo_url ~* '^https?://[^\s]+$' and char_length(demo_url) <= 300)),
  slides_url    text check (slides_url is null or (slides_url ~* '^https?://[^\s]+$' and char_length(slides_url) <= 300))
);

-- 4 people max per team: at most 4 names in "members" (separated by commas).
alter table public.submissions drop constraint if exists submissions_members_max_4;
alter table public.submissions
  add constraint submissions_members_max_4 check (array_length(string_to_array(members, ','), 1) <= 4);

-- One submission per team name, whatever the capitals. Twice = error code "23505".
create unique index if not exists submissions_team_unique on public.submissions (lower(team_name));

-- The team lead must have registered first (same email as on /register).
-- If not, the database refuses with the message "lead_not_registered".
create or replace function public.check_submission_lead()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.registrations where lower(email) = lower(new.lead_email)) then
    raise exception 'lead_not_registered' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists submissions_lead_must_be_registered on public.submissions;
create trigger submissions_lead_must_be_registered
  before insert on public.submissions
  for each row execute function public.check_submission_lead();

alter table public.submissions enable row level security;

grant insert on public.submissions to anon, authenticated;
grant select on public.submissions to authenticated;

drop policy if exists "Anyone can submit a project" on public.submissions;
create policy "Anyone can submit a project"
  on public.submissions
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Organizers can read submissions" on public.submissions;
create policy "Organizers can read submissions"
  on public.submissions
  for select
  to authenticated
  using (public.is_admin());

-- Organizers can delete a project (e.g. a test or a duplicate) from the dashboard.
grant delete on public.submissions to authenticated;
drop policy if exists "Organizers can delete submissions" on public.submissions;
create policy "Organizers can delete submissions"
  on public.submissions
  for delete
  to authenticated
  using (public.is_admin());


-- =====================================================================================
-- STAYING THE NIGHT: does the person sleep at the venue? (asked on /register, editable on /dashboard)
-- true = staying, false = not staying, null = no answer.
-- =====================================================================================
alter table public.registrations add column if not exists staying_overnight boolean;
