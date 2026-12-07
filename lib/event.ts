/*
 * DATA: event.ts
 * OWNER: Salma · BRANCH: salma   (updated by Fadi with the real event info)
 * PURPOSE: All the event's text and dates live HERE, in one place.
 *          Components receive this data through props, so to change the date,
 *          a schedule row or a link, you edit this file only (never the components).
 *
 * Text taken from the club's design (landing page mockup).
 * STILL TO CONFIRM (search for "TODO" below): the real date, the full phone number,
 * the social links, the Day 2 / Day 3 programme, and 2 or 3 days (the design shows both).
 */
import type { EventInfo, ScheduleDay } from "@/types/event";

const DAYS: ScheduleDay[] = [
  {
    label: "Day 1",
    items: [
      { time: "17:00", title: "Check-in and registration" },
      { time: "", title: "Opening ceremony and challenge presentation" },
      { time: "18:30", title: "Workshop" },
      { time: "20:00", title: "Dinner" },
      { time: "21:00", title: "Project work and mentoring" },
      { time: "00:00", title: "Snacks available during overnight project work" },
    ],
  },
  {
    label: "Day 2",
    // TODO: real Day 2 programme.
    items: [{ time: "", title: "Programme coming soon" }],
  },
  {
    label: "Day 3",
    // TODO: real Day 3 programme (project submission deadline, demos, jury, prizes).
    items: [{ time: "", title: "Programme coming soon" }],
  },
];

export const EVENT: EventInfo = {
  name: "Ignite",
  tagline: "Where ideas ignite innovation",
  subtitle: "Ignite - Spark your ideas, light up tomorrow",
  kind: "Ideathon",
  clubName: "Numidia Computer Society",
  location: "Numidia Institute of Technology, Algeria",
  // TODO: real start date. ISO date WITH timezone (+01:00 = Algeria), so the countdown is right on every computer.
  startDate: "2027-03-15T17:00:00+01:00",
  // The same date written for humans (keep both in sync when you change the date).
  dateText: "Monday 15 March 2027, 17:00",

  contact: {
    email: "numidiacomputersociety@gmail.com",
    phone: "+213", // TODO: full phone number
    instagram: "", // TODO: https://instagram.com/...
    linkedin: "", // TODO: https://linkedin.com/company/...
    discord: "", // TODO: https://discord.gg/...
  },

  about: {
    intro: "A high-impact ideathon experience that brings creative minds together to innovate, collaborate, and shape new ideas.",
    pillars: [
      { title: "Think", text: "Think without limits. Innovate without boundaries." },
      { title: "Imagine", text: "Imagine the future. Build it today." },
      { title: "Innovate", text: "Challenge ideas. Engineer solutions." },
    ],
  },

  stats: [
    { label: "Participants", value: "+70", text: "Expected attendees from various universities." },
    { label: "Mentors", value: "+10", text: "Expert mentors guiding participants." },
    // TODO: the design says 2 days here but shows Day 1 / Day 2 / Day 3 tabs in the schedule. Confirm.
    { label: "Days", value: "2", text: "Action-packed days of innovation." },
  ],

  navLinks: [
    { label: "Schedule", href: "/#schedule" },
    { label: "Submit project", href: "/submit" },
    { label: "Register", href: "/register" },
  ],

  days: DAYS,
  schedule: DAYS[0].items,
};
