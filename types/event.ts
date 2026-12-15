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

/** One row of the event schedule. Example: { time: "18:30", title: "Workshop" } */
export type ScheduleItem = {
  /** "" when the row has no time of its own (it follows the row above). */
  time: string;
  /** Optional end time, e.g. "02:00" for a row that runs 00:00–02:00. */
  end?: string;
  title: string;
  speaker?: string; // the "?" means this field is optional
  description?: string;
};

/** One day of the ideathon (the "Day 1 / Day 2 / Day 3" tabs). */
export type ScheduleDay = {
  label: string;
  /** Shown at the top of the day, e.g. "Friday 18 December 2026". */
  date?: string;
  items: ScheduleItem[];
};

/** Contact info and social links (used by the footer). "" = not known yet. */
export type EventContact = {
  email: string;
  phone: string;
  instagram: string;
  linkedin: string;
  discord: string;
};

/** One of the "Think / Imagine / Innovate" blocks in the About section. */
export type AboutPillar = {
  title: string;
  text: string;
};

/** One card in the "Meet Ignite" section, e.g. { label: "Participants", value: "+70", text: "..." } */
export type EventStat = {
  label: string;
  value: string;
  text: string;
};

/** One question of the FAQ section. Words between *stars* in the answer are orange. */
export type FaqItem = {
  question: string;
  answer: string;
};

/** Everything about the event in one object (see lib/event.ts). */
export type EventInfo = {
  name: string;
  /** Short line under the logo, e.g. "Where ideas ignite innovation". */
  tagline: string;
  /** Second line under the title, e.g. "Ignite - Spark your ideas, light up tomorrow". */
  subtitle: string;
  /** What kind of event, e.g. "Ideathon". */
  kind: string;
  /** Who organises it (footer: "Organized by ..."). */
  clubName: string;
  location: string;
  /** Start date in ISO format WITH timezone, e.g. "2027-03-15T17:00:00+01:00" (the countdown uses it). */
  startDate: string;
  /** The same date written for humans, e.g. "Monday 15 March 2027, 17:00" */
  dateText: string;
  /** When the registration form closes (ISO date with timezone). */
  registrationDeadline: string;
  contact: EventContact;
  /** The "About Ignite" section: one intro sentence + the Think / Imagine / Innovate blocks. */
  about: { intro: string; pillars: AboutPillar[] };
  /** The "Meet Ignite" cards (participants, mentors, days). */
  /** The sentence under the "Ignite by the numbers" title, *stars* = highlighted words. */
  statsIntro: string;
  stats: EventStat[];
  navLinks: NavLink[];
  /** Frequently asked questions (the FAQ section). */
  faq: FaqItem[];
  /** The 3 days of the programme. */
  days: ScheduleDay[];
  /** OLD: the Day 1 rows only. Kept so older components still work. Use `days` instead. */
  schedule: ScheduleItem[];
};
