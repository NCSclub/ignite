/*
 * LIB: registration.ts
 * OWNER: Moufdi (reviewed by Fadi)
 * BRANCH: moufdi   (your own branch: all your files go here)
 * PURPOSE: The ONE function that sends a registration to Supabase.
 *          The form calls registerUser(data) and shows the result.
 *
 * CONCEPTS YOU'LL PRACTISE: async/await, try/catch, the Supabase insert API.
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
import type { RegisterResult, RegistrationData } from "@/types/registration";

export async function registerUser(data: RegistrationData): Promise<RegisterResult> {
  // PLACEHOLDER: no real logic yet. Replace this with the Supabase insert.
  console.log("registerUser called with:", data);
  return { success: false, error: "Registration is not built yet (see lib/registration.ts)." };
}
