/*
 * LIB: admin.ts
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Everything the organizer dashboard (/dashboard) needs from Supabase:
 *          sign in with the organizers' password, check "is this person an organizer?",
 *          load registrations + projects, check people in, edit / delete / add people,
 *          group people into teams, and export to Excel (CSV).
 *
 * SECURITY: the website key can't read anything. Reading only works when the logged-in
 *           email is in the "admins" table (rules in supabase/schema.sql).
 */
import { friendlyRegistrationError } from "@/lib/registration";
import { supabase } from "@/lib/supabase";
import { EVENT } from "@/lib/event";

export type RegistrationRow = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  university: string;
  student_id: string;
  major: string;
  year_of_study: string;
  discord: string | null;
  team_name?: string | null;
  team_members?: string | null;
  /** When the person was checked in at the event (null = not yet). */
  checked_in_at?: string | null;
  /** Private organizer notes. */
  notes?: string | null;
  /** Staying the night at the venue? true = yes, false = no, null = no answer. */
  staying_overnight?: boolean | null;
};

/** The fields an organizer can change on a person. */
export type RegistrationEdit = Pick<
  RegistrationRow,
  "full_name" | "email" | "phone" | "university" | "student_id" | "major" | "year_of_study" | "discord" | "team_name" | "team_members" | "notes" | "staying_overnight"
>;

/** People who wrote the same team name (any capitals / spaces) = one team. */
export type Team = {
  key: string;
  name: string;
  people: RegistrationRow[];
  /** Teammates' names people typed on their form (may include people who haven't registered yet). */
  namedMembers: string[];
  project: SubmissionRow | null;
};

export const TEAM_MAX = 4;

export type SubmissionRow = {
  id: string;
  created_at: string;
  team_name: string;
  lead_email: string;
  members: string;
  project_title: string;
  description: string;
  repo_url: string;
  demo_url: string | null;
  slides_url: string | null;
};

/** The organizers' shared account. Its password lives in Supabase (Authentication → Users), never in this code. */
export const ORGANIZER_EMAIL = EVENT.contact.email;

/** Signs the organizers in with the dashboard password. Returns an error message, or null if it worked. */
export async function signInWithPassword(password: string): Promise<string | null> {
  if (!supabase) return "The website is not connected to the database (.env.local is missing).";
  const { error } = await supabase.auth.signInWithPassword({ email: ORGANIZER_EMAIL, password });
  if (!error) return null;
  if (error.status === 429) return "Too many tries. Wait a minute and try again.";
  if (error.status === 400) return "Wrong password.";
  return "Could not sign in. Check your internet and try again.";
}

/** true when the logged-in person is an organizer. */
export async function checkIsOrganizer(): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("is_admin");
  return !error && data === true;
}

export async function loadRegistrations(): Promise<RegistrationRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("registrations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) throw new Error(error.message);
  return data as RegistrationRow[];
}

export async function loadSubmissions(): Promise<SubmissionRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return data as SubmissionRow[];
}

/** Result of a change: null = it worked, otherwise a sentence to show. */
type Problem = string | null;

export async function updateRegistration(id: string, edit: Partial<RegistrationEdit>): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase.from("registrations").update(edit).eq("id", id);
  return error ? friendlyRegistrationError(error) : null;
}

export async function setCheckedIn(id: string, checkedIn: boolean): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase
    .from("registrations")
    .update({ checked_in_at: checkedIn ? new Date().toISOString() : null })
    .eq("id", id);
  return error ? "Could not save the check-in. Try again." : null;
}

/** Staying the night? (one tap on the dashboard). */
export async function setStaying(id: string, staying: boolean | null): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase.from("registrations").update({ staying_overnight: staying }).eq("id", id);
  if (!error) return null;
  return error.message.includes("staying_overnight")
    ? "The staying column is missing: run supabase/schema.sql in Supabase first."
    : "Could not save. Try again.";
}

/** Puts these people in a team (or takes them out of any team with null). Max 4 per team: the database checks it. */
export async function setTeamFor(ids: string[], teamName: string | null): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  if (!ids.length) return null;
  const name = teamName?.trim() || null;
  const { error } = await supabase
    .from("registrations")
    .update(name ? { team_name: name } : { team_name: null, team_members: null })
    .in("id", ids);
  return error ? friendlyRegistrationError(error) : null;
}

/** Renames a team for everyone in it. */
export async function renameTeam(ids: string[], newName: string): Promise<Problem> {
  return setTeamFor(ids, newName);
}

export async function deleteRegistration(id: string): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase.from("registrations").delete().eq("id", id);
  return error ? "Could not delete. Try again." : null;
}

/** Adds someone by hand (e.g. registered on paper at the door). Same rules as the public form. */
export async function addRegistration(edit: RegistrationEdit): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase.from("registrations").insert({ ...edit, email: edit.email.trim().toLowerCase() });
  return error ? friendlyRegistrationError(error) : null;
}

export async function deleteSubmission(id: string): Promise<Problem> {
  if (!supabase) return "Not connected to the database.";
  const { error } = await supabase.from("submissions").delete().eq("id", id);
  return error ? "Could not delete. Try again." : null;
}

/** Check if registrations are currently open. */
export async function isRegistrationsOpen(): Promise<boolean> {
  if (!supabase) return true;
  const { data, error } = await supabase
    .from("registrations")
    .select("is_registrations_open")
    .limit(1)
    .single();
  if (error) {
    // If no rows exist yet, treat as open (default behavior)
    if (error.code === "PGRST116") return true;
    return true;
  }
  return data.is_registrations_open === true;
}

/** Close registrations (sets is_registrations_open to false on all rows). */
export async function closeRegistrations(): Promise<string | null> {
  if (!supabase) return "The website is not connected to the database.";
  const { error } = await supabase
    .from("registrations")
    .update({ is_registrations_open: false });
  return error ? "Could not close registrations. Try again." : null;
}

/** Open registrations (sets is_registrations_open to true on all rows). */
export async function openRegistrations(): Promise<string | null> {
  if (!supabase) return "The website is not connected to the database.";
  const { error } = await supabase
    .from("registrations")
    .update({ is_registrations_open: true });
  return error ? "Could not open registrations. Try again." : null;
}

const teamKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

/** Groups registrations into teams (biggest first) and finds each team's project. */
export function groupTeams(registrations: RegistrationRow[], submissions: SubmissionRow[]): Team[] {
  const teams = new Map<string, Team>();
  for (const r of registrations) {
    if (!r.team_name?.trim()) continue;
    const key = teamKey(r.team_name);
    const team = teams.get(key) ?? { key, name: r.team_name.trim(), people: [], namedMembers: [], project: null };
    team.people.push(r);
    for (const n of (r.team_members ?? "").split(",")) {
      const name = n.trim();
      if (name && !team.namedMembers.some((m) => m.toLowerCase() === name.toLowerCase())) team.namedMembers.push(name);
    }
    teams.set(key, team);
  }
  for (const s of submissions) {
    const team = teams.get(teamKey(s.team_name));
    if (team) team.project = s;
  }
  return [...teams.values()].sort((a, b) => b.people.length - a.people.length || a.name.localeCompare(b.name));
}

/** Turns rows into a CSV file (opens in Excel / Google Sheets) and downloads it. */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  // A cell starting with = + - @ would run as a formula in Excel: a leading ' keeps it plain text.
  const cell = (v: unknown) => {
    let text = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => cell(r[h])).join(","))].join("\r\n");
  // "﻿" makes Excel read accents and Arabic letters correctly.
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
