/*
 * SCRIPT: scripts/test-db.mjs   (run it with: npm run test:db)
 * OWNER: Fadi
 * PURPOSE: Tests supabase/schema.sql on a real Postgres that runs inside Node (PGlite).
 *          No Supabase account, no internet, nothing to install. It checks that:
 *          good sign-ups are saved, bad ones are refused, the same email can't register twice,
 *          the public website key can't read or delete anyone's data, only organizers can read,
 *          and projects can only be submitted by a registered team lead.
 *          Run it after ANY change to supabase/schema.sql. It must say "0 failed".
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "fs";

const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

// The pieces Supabase already has in every project: the anon/authenticated roles and auth.jwt().
const SUPABASE_BASICS = `
  create role anon nologin; create role authenticated nologin;
  grant usage on schema public to anon, authenticated;
  create schema auth; grant usage on schema auth to anon, authenticated;
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  grant execute on function auth.jwt() to anon, authenticated;`;

let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => {
  if (cond) pass++; else fail++;
  console.log(`${cond ? "PASS" : "FAIL"}  ${name} ${extra}`);
};

const db = new PGlite();
await db.exec(SUPABASE_BASICS);
await db.exec(sql);
await db.exec(sql);
ok("schema runs twice without error", true);

// A table made by the FIRST version of this file must upgrade cleanly.
const db2 = new PGlite();
await db2.exec(SUPABASE_BASICS + `
  create table public.registrations (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
    full_name text not null, email text not null unique, student_id text not null, major text not null, year_of_study text not null);`);
try { await db2.exec(sql); ok("upgrades a table from the old file", true); }
catch (e) { ok("upgrades a table from the old file", false, e.message); }

// Run a query as the public website (anon) or as someone logged in with this email.
async function as(who, q, params = []) {
  if (who === "anon") await db.exec("set role anon; select set_config('request.jwt.claims', '', false);");
  else await db.exec(`set role authenticated; select set_config('request.jwt.claims', '${JSON.stringify({ email: who, role: "authenticated" })}', false);`);
  try { return await db.query(q, params); }
  finally { await db.exec("reset role; select set_config('request.jwt.claims', '', false);"); }
}
const expect = async (name, who, q, params, expectOk, code) => {
  try { await as(who, q, params); ok(name, expectOk); }
  catch (e) { ok(name, !expectOk && (!code || e.code === code || e.message === code), `[${e.code}] ${e.message.slice(0, 70)}`); }
};

// --- registrations ---
// Registrations are closed to the public since the deadline (15 Dec 2026, 20:00 Algeria):
// only organizers can add people now, so the sign-up tests below run as the organizer.
await db.exec("insert into public.admins (email) values ('boss@club.dz')");
const reg = `insert into public.registrations (full_name,email,phone,university,student_id,major,year_of_study,discord) values ($1,$2,$3,$4,$5,$6,$7,$8)`;
await expect("valid sign-up (no discord) as organizer", "boss@club.dz", reg, ["Ali Ben", "ali@uni.dz", "0555 12 34 56", "USTHB", "202312345", "CS", "L2", null], true);
await expect("valid sign-up with discord + intl phone", "boss@club.dz", reg, ["Sara K", "sara@uni.dz", "+213 555 12 34 56", "ENSIA", "S1", "AI", "M1", "sara_k"], true);
await expect("public key cannot sign up after the deadline", "anon", reg, ["Late One", "late@uni.dz", "0555123458", "USTHB", "9", "CS", "L2", null], false, "42501");
await expect("same email different capitals refused", "boss@club.dz", reg, ["Ali 2", "ALI@uni.dz", "0555123457", "USTHB", "2", "CS", "L2", null], false, "23505");
await expect("bad phone refused", "boss@club.dz", reg, ["Bob X", "bob@uni.dz", "call me", "USTHB", "3", "CS", "L1", null], false, "23514");
await expect("bad email refused", "boss@club.dz", reg, ["Bob X", "bob-at-uni", "0555123456", "USTHB", "3", "CS", "L1", null], false, "23514");
await expect("missing university refused", "boss@club.dz", reg, ["Bob X", "bob2@uni.dz", "0555123456", null, "3", "CS", "L1", null], false, "23502");
await expect("public key cannot read attendees", "anon", "select * from public.registrations", [], false, "42501");
await expect("public key cannot delete", "anon", "delete from public.registrations", [], false, "42501");

// --- organizers ---
let r = await as("boss@club.dz", "select email from public.registrations");
ok("organizer sees all sign-ups", r.rows.length === 2, `(${r.rows.length})`);
r = await as("BOSS@club.dz", "select email from public.registrations");
ok("organizer email works with capitals", r.rows.length === 2, `(${r.rows.length})`);
r = await as("random@gmail.com", "select email from public.registrations");
ok("logged-in NON-organizer sees nothing", r.rows.length === 0, `(${r.rows.length})`);
await expect("public key cannot read the organizers list", "anon", "select * from public.admins", [], false, "42501");
r = await as("anon", "select public.is_admin_email('Boss@Club.dz') a, public.is_admin_email('x@y.z') b");
ok("login screen can check 'is this an organizer?'", r.rows[0].a === true && r.rows[0].b === false);
await expect("organizer can delete sign-ups from the website", "boss@club.dz", "delete from public.registrations where email = 'nobody@uni.dz'", [], true);

// --- project submissions ---
const sub = `insert into public.submissions (team_name,lead_email,members,project_title,description,repo_url,demo_url,slides_url) values ($1,$2,$3,$4,$5,$6,$7,$8)`;
const goodSub = ["Byte Me", "ali@uni.dz", "Ali Ben, Sara K", "Smart Parking", "An app that finds free parking spots.", "https://github.com/x/y", null, null];
await expect("registered lead can submit", "anon", sub, goodSub, true);
await expect("same team name again refused", "anon", sub, ["BYTE ME", "sara@uni.dz", "Sara", "Other", "Another project idea.", "https://github.com/a/b", null, null], false, "23505");
await expect("lead who never registered refused", "anon", sub, ["Ghosts", "ghost@uni.dz", "Nobody", "Boo", "A project by nobody at all.", "https://github.com/g/h", null, null], false, "lead_not_registered");
await expect("lead email with capitals still matches", "anon", sub, ["Team Two", "SARA@UNI.DZ", "Sara", "Second", "A second valid project.", "https://gitlab.com/s/t", "https://demo.app", null], true);
await expect("link that is not a web address refused", "anon", sub, ["Team 3", "ali@uni.dz", "Ali", "Third", "A third valid project.", "github.com/no-https", null, null], false, "23514");
await expect("too-short description refused", "anon", sub, ["Team 4", "ali@uni.dz", "Ali", "Fourth", "short", "https://github.com/a/c", null, null], false, "23514");
await expect("public key cannot read submissions", "anon", "select * from public.submissions", [], false, "42501");
r = await as("boss@club.dz", "select team_name from public.submissions");
ok("organizer sees all submissions", r.rows.length === 2, `(${r.rows.length})`);
r = await as("random@gmail.com", "select team_name from public.submissions");
ok("logged-in NON-organizer sees no submissions", r.rows.length === 0, `(${r.rows.length})`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
