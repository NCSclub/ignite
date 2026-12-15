/*
 * LIB: registration.ts
 * OWNER: Moufdi (reviewed by Fadi)
 * BRANCH: moufdi   (your own branch: all your files go here)
 * PURPOSE: The ONE function that sends a registration to Supabase.
 *          The form calls registerUser(data) and shows the result.
 *
 * CONCEPTS YOU'LL PRACTISE: async/await, try/catch, the Supabase insert API.
 *
 * STATUS: built by Fadi on 2026-12-07 so the team could merge. Moufdi: read it, it's yours to improve.
 *
 * DONE WHEN
 * - Submitting the form adds a new row in the "registrations" table (check it in the Supabase dashboard).
 * - Registering twice with the same email returns { success: false, error: "..." } with a friendly message.
 * - If Supabase is not configured, it returns a clear error instead of crashing.
 *
 * HINTS
 * - Fadi creates the table and gives you the keys for your .env.local (privately). Don't create your own project.
 * - Columns use snake_case (full_name), TypeScript uses camelCase (fullName): convert them.
 * - Look up: supabase.from("registrations").insert({...})
 * - The insert returns { error }. If error exists, return { success: false, error: error.message }.
 * - Duplicate email error code is "23505".
 * - Do NOT add .select() after .insert(): the database rules block reading on purpose, so it would fail.
 */
import { supabase } from "@/lib/supabase";
import type { RegisterResult, RegistrationData } from "@/types/registration";

/** Which check failed in the database → which field the attendee should fix. */
const FIELD_ERRORS: Record<string, string> = {
  registrations_full_name_check: "Please enter your full name (2 to 100 characters).",
  registrations_email_check: "Please enter a valid email address.",
  registrations_phone_check: "Please enter a valid Algerian phone number, e.g. 0555 12 34 56.",
  registrations_university_check: "Please enter your university name.",
  registrations_student_id_check: "Please enter your student ID.",
  registrations_major_check: "Please enter your major.",
  registrations_year_of_study_check: "Please choose your year of study.",
  registrations_discord_check: "Your Discord username looks too short or too long.",
  registrations_team_name_check: "Please enter your team name (2 to 60 characters).",
  registrations_team_members_check: "A team is 4 people max: enter up to 3 teammates' names.",
};

export async function registerUser(data: RegistrationData): Promise<RegisterResult> {
  if (!supabase) {
    return { success: false, error: "Registration is not open yet (the website is not connected to the database)." };
  }

  try {
    const { data: statusRow, error: statusError } = await supabase
      .from("registrations")
      .select("is_registrations_open")
      .limit(1);

    if (!statusError && statusRow && statusRow.length > 0) {
      const isOpen = statusRow[0].is_registrations_open;
      if (!isOpen) {
        return { success: false, error: "Registrations are currently closed." };
      }
    }
  } catch {
    // If we can't check the status, allow the insert to proceed (backwards compatibility)
  }

  const discord = data.discord?.trim();
  const teamName = data.teamName?.trim();
  const teamMembers = data.teamMembers?.trim();

  try {
    // No .select() after .insert(): the website is not allowed to read the table back.
    const row = {
      full_name: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      university: data.university.trim(),
      student_id: data.studentId.trim(),
      major: data.major.trim(),
      year_of_study: data.yearOfStudy.trim(),
      discord: discord ? discord : null,
      // Team columns are only sent by people who have a team.
      ...(teamName ? { team_name: teamName, team_members: teamMembers || null } : {}),
    };
    const withStay: Record<string, unknown> =
      data.stayingOvernight === undefined ? row : { ...row, staying_overnight: data.stayingOvernight };
    let { error } = await supabase.from("registrations").insert(withStay);

    // Safety net: if the database doesn't have the "staying_overnight" column yet (the SQL in
    // supabase/schema.sql hasn't been run), register the person anyway, without that answer.
    if (error && data.stayingOvernight !== undefined && error.message.includes("staying_overnight")) {
      ({ error } = await supabase.from("registrations").insert(row));
    }

    if (!error) return { success: true };
    return { success: false, error: friendlyRegistrationError(error) };
  } catch {
    return { success: false, error: "Could not register. Check your internet and try again." };
  }
}

/** Turns a database refusal into a sentence a person understands (used by the form and the dashboard). */
export function friendlyRegistrationError(error: { code?: string; message: string }): string {
  if (error.message.includes("team_full")) {
    return "This team already has 4 members (the maximum). Check the team name with your teammates, or join another team.";
  }
  if (error.code === "23505") return "This email is already registered. You're on the list!";
  if (error.code === "23514") {
    const field = Object.keys(FIELD_ERRORS).find((name) => error.message.includes(name));
    return field ? FIELD_ERRORS[field] : "Some fields look wrong. Please check them.";
  }
  if (error.code === "23502") return "Please fill in all the required fields.";
  return "Could not save. Check your internet and try again.";
}
