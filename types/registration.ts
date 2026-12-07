/*
 * TYPES: registration.ts
 * PURPOSE: Describes the data an attendee sends when they register,
 *          and what registerUser() gives back.
 *          The fields here MUST match the columns in supabase/schema.sql.
 */

/** What the registration form collects. */
export type RegistrationData = {
  fullName: string;
  email: string;
  phone: string;
  discordTag: string;
  university: string;
  studentId: string;
  major: string;
  yearOfStudy: string;
};

/** What registerUser() returns: either it worked, or it failed with a message. */
export type RegisterResult =
  | { success: true }
  | { success: false; error: string };
