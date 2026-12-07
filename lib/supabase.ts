/*
 * LIB: supabase.ts
 * OWNER: Fadi (also the only one who manages .env.local and the Supabase project)
 * BRANCH: fadi   (your own branch: all your files go here)
 * PURPOSE: Creates ONE Supabase client that the whole app shares.
 *
 * HOW IT WORKS
 * - The URL and key come from environment variables (the file .env.local).
 *   Never paste them directly in code: code goes to GitHub, .env.local does not.
 * - Variables that start with NEXT_PUBLIC_ can be read in the browser.
 *   That is OK for the "publishable" (also called "anon") key, because the
 *   database rules in supabase/schema.sql only allow INSERTING registrations.
 * - NEVER put the "service_role" / "secret" key in a NEXT_PUBLIC_ variable.
 *
 * If the variables are missing, `supabase` is null instead of crashing,
 * so the site still runs before Supabase is set up.
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** true when both environment variables are filled in. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** The shared client, or null if .env.local is not set up yet. */
export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
