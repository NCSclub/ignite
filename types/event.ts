/*
 * TYPES: event.ts
 * PURPOSE: Describes the SHAPE of the event data (what fields exist and their types).
 *          A "type" does nothing at runtime. It only helps TypeScript warn you
 *          when you forget a field or use the wrong kind of value.
 */

/** One link in the navbar (or footer). Example: { label: "Schedule", href: "/#schedule" } */
export type NavLink = {
  label: string;
  href: string;
};

/** One row of the event schedule. Example: { time: "10:00", title: "Opening talk", speaker: "Dr. X" } */
export type ScheduleItem = {
  time: string;
  title: string;
  speaker?: string; // the "?" means this field is optional
  description?: string;
};

/** Everything about the event in one object (see lib/event.ts). */
export type EventInfo = {
  name: string;
  tagline: string;
  clubName: string;
  location: string;
  /** Start date in ISO format, e.g. "2027-03-15T09:00:00+01:00" */
  startDate: string;
  /** The same date written for humans, e.g. "Monday 15 March 2027, 9:00" */
  dateText: string;
  navLinks: NavLink[];
  schedule: ScheduleItem[];
};
