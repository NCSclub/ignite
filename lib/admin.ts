/*
 * LIB: admin.ts
 * OWNER: Fadi · BRANCH: fadi
 * PURPOSE: Everything the organizer dashboard (/dashboard) needs from Supabase:
 *          log in with an email link (no password), check "is this person an organizer?",
 *          and load the registrations and project submissions.
 *
 * SECURITY: the website key can't read anything. Reading only works when the logged-in
 *           email is in the "admins" table (rules in supabase/schema.sql).
 */
import { supabase } from "@/lib/supabase";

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
};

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

/** Sends a login link by email, but only to organizers. Returns an error message, or null if sent. */
export async function sendLoginLink(email: string): Promise<string | null> {
  if (!supabase) return "The website is not connected to the database (.env.local is missing).";

  const { data: isOrganizer, error: checkError } = await supabase.rpc("is_admin_email", { check_email: email });
  if (checkError) return "Could not check this email. Try again.";
  if (!isOrganizer) return "This email is not on the organizers list.";

  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${window.location.origin}/dashboard` },
  });
  if (error) {
    if (error.status === 429) return "Too many login emails were sent. Wait a few minutes and try again.";
    return `Could not send the login email: ${error.message}`;
  }
  return null;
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

/** Turns rows into a CSV file (opens in Excel / Google Sheets) and downloads it. */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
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
