/*
 * TYPES: registration.ts
 * OWNER: Fadi (ask before changing: the form, registerUser() and the database all depend on it)
 * PURPOSE: Describes the data an attendee sends when they register,
 *          and what registerUser() gives back.
 *          The fields here MUST match the columns in supabase/schema.sql:
 *
 *          TypeScript (here)   →   database column
 *          fullName            →   full_name
 *          email               →   email
 *          phone               →   phone
 *          university          →   university
 *          studentId           →   student_id
 *          major               →   major
 *          yearOfStudy         →   year_of_study
 *          discord             →   discord        (optional: send null if empty)
 *          teamName            →   team_name      (optional: only when they have a team)
 *          teamMembers         →   team_members   (optional: teammates' names, comma separated)
 *          stayingOvernight    →   staying_overnight (true = sleeps at the venue, false = goes home)
 */

/** What the registration form collects. */
export type RegistrationData = {
  fullName: string;
  email: string;
  /** e.g. "0555 12 34 56" or "+213 555 12 34 56" */
  phone: string;
  university: string;
  studentId: string;
  major: string;
  yearOfStudy: string;
  /** Discord username. Optional: the "?" means it can be missing. */
  discord?: string;
  /** Team name, written the same way by every member. Missing = registering alone. */
  teamName?: string;
  /** Are they staying the night at the venue? */
  stayingOvernight?: boolean;
  /** The teammates' full names, e.g. "Amel Hadj, Yacine Bouzid". */
  teamMembers?: string;
};

/** What registerUser() returns: either it worked, or it failed with a message. */
export type RegisterResult =
  | { success: true }
  | { success: false; error: string };
