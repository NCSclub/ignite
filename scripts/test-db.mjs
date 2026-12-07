/*
 * SCRIPT: scripts/test-db.mjs   (run it with: npm run test:db)
 * OWNER: Fadi
 * PURPOSE: Tests supabase/schema.sql on a real Postgres that runs inside Node (PGlite).
 *          No Supabase account, no internet, nothing to install. It checks that:
 *          good sign-ups are saved, bad ones are refused, the same email can't register twice,
 *          and the public website key can't read or delete anyone's data.
 *          Run it after ANY change to supabase/schema.sql. It must say "0 failed".
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "fs";
const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated;`);
let pass = 0, fail = 0;
const ok = (name, cond, extra="") => { if (cond) pass++; else fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name} ${extra}`); };
await db.exec(sql); await db.exec(sql); ok("schema runs twice without error", true);
// simulate a table made by the OLD version of the file, then upgrade
const db2 = new PGlite();
await db2.exec(`create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated;
create table public.registrations (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 full_name text not null, email text not null unique, student_id text not null, major text not null, year_of_study text not null);`);
try { await db2.exec(sql); ok("upgrades a table from the old file", true); } catch(e) { ok("upgrades a table from the old file", false, e.message); }
const cols = (await db.query(`select column_name from information_schema.columns where table_name='registrations' order by ordinal_position`)).rows.map(r=>r.column_name);
ok("all columns exist", ["phone","university","discord"].every(c=>cols.includes(c)), cols.join(","));
async function asAnon(q, params=[]) { await db.exec("set role anon"); try { return await db.query(q, params); } finally { await db.exec("reset role"); } }
const ins = `insert into public.registrations (full_name,email,phone,university,student_id,major,year_of_study,discord) values ($1,$2,$3,$4,$5,$6,$7,$8)`;
const good = ["Ali Ben", "ali@uni.dz", "0555 12 34 56", "USTHB", "202312345", "CS", "L2", null];
const tryIns = async (name, row, expectOk, code) => { try { await asAnon(ins, row); ok(name, expectOk); } catch (e) { ok(name, !expectOk && (!code || e.code === code), `[${e.code}] ${e.message.slice(0,70)}`); } };
await tryIns("valid sign-up (no discord) as public key", good, true);
await tryIns("valid sign-up with discord + intl phone", ["Sara K", "sara@uni.dz", "+213 555 12 34 56", "ENSIA", "S1", "AI", "M1", "sara_k"], true);
await tryIns("same email different capitals refused", ["Ali 2", "ALI@uni.dz", "0555123457", "USTHB", "2", "CS", "L2", null], false, "23505");
await tryIns("bad phone refused", ["Bob X", "bob@uni.dz", "call me", "USTHB", "3", "CS", "L1", null], false, "23514");
await tryIns("bad email refused", ["Bob X", "bob-at-uni", "0555123456", "USTHB", "3", "CS", "L1", null], false, "23514");
await tryIns("missing university refused", ["Bob X", "bob2@uni.dz", "0555123456", null, "3", "CS", "L1", null], false, "23502");
try { const r = await asAnon("select * from public.registrations"); ok("public key cannot read attendees", r.rows.length === 0, `(saw ${r.rows.length} rows)`); } catch (e) { ok("public key cannot read attendees", true, `[${e.code}] blocked`); }
try { await asAnon("delete from public.registrations"); const n=(await db.query("select count(*)::int n from public.registrations")).rows[0].n; ok("public key cannot delete", n===2, `(rows left ${n})`); } catch (e) { ok("public key cannot delete", true, `[${e.code}] blocked`); }
const n = (await db.query("select count(*)::int n from public.registrations")).rows[0].n;
ok("dashboard (admin) sees the 2 real sign-ups", n === 2, `(${n})`);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
