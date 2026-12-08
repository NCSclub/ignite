/*
 * DATA: event.ts
 * OWNER: Salma · BRANCH: salma   (updated by Fadi with the real event info)
 * PURPOSE: All the event's text and dates live HERE, in one place.
 *          Components receive this data through props, so to change the date,
 *          a schedule row or a link, you edit this file only (never the components).
 *
 * Text taken from the club's design (landing page mockup). The design is the reference.
 * Words between *stars* are shown in orange (like in the design).
 * STILL TO CONFIRM (search for "TODO" below): the full phone number,
 * the social links.
 */
import type { EventInfo, ScheduleDay } from "@/types/event";

const DAYS: ScheduleDay[] = [
  {
    label: "Day 1",
    date: "Thursday 17 December 2026",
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
    date: "Friday 18 December 2026",
    items: [
      { time: "00:00", end: "02:00", title: "Snacks available during overnight project work" },
      { time: "08:00", end: "09:00", title: "Breakfast" },
      { time: "09:00", end: "12:00", title: "Project work and mentoring" },
      { time: "12:00", end: "14:00", title: "Lunch and Friday prayer break" },
      { time: "14:00", end: "20:00", title: "Project development, mentoring, and pitch preparation" },
      { time: "20:00", end: "21:00", title: "Dinner" },
      { time: "21:00", end: "00:00", title: "Project refinement and pitch rehearsal" },
    ],
  },
  {
    label: "Day 3",
    date: "Saturday 19 December 2026",
    items: [
      { time: "00:00", end: "02:00", title: "Snacks available during overnight project work" },
      { time: "07:30", end: "08:30", title: "Breakfast" },
      { time: "08:30", end: "09:00", title: "Final project adjustments" },
      { time: "09:00", end: "09:30", title: "Project submissions" },
      { time: "09:30", end: "10:00", title: "Pitch setup and technical checks" },
      { time: "10:00", end: "11:30", title: "Final pitches" },
      { time: "11:30", end: "12:00", title: "Jury deliberation and participant break" },
      { time: "12:00", end: "13:00", title: "Lunch break" },
      { time: "13:00", end: "14:00", title: "Closing ceremony, winner announcements, and awards" },
      { time: "14:00", title: "Event concludes" },
    ],
  },
];

export const EVENT: EventInfo = {
  name: "Ignite",
  tagline: "Where ideas ignite innovation",
  subtitle: "Ignite - Spark your ideas, light up tomorrow",
  kind: "Ideathon",
  clubName: "Numidia Computer Society",
  location: "Numidia Institute of Technology, Algeria",
  // ISO date WITH timezone (+01:00 = Algeria), so the countdown is right on every computer.
  // 17:00 = check-in time (Day 1 of the schedule).
  startDate: "2026-12-17T17:00:00+01:00",
  // The same date written for humans (keep both in sync when you change the date). No time on purpose.
  dateText: "Thursday 17 December 2026",

  contact: {
    email: "numidiacomputersociety@gmail.com",
    phone: "+213", // TODO: full phone number
    instagram: "", // TODO: https://instagram.com/...
    linkedin: "", // TODO: https://linkedin.com/company/...
    discord: "", // TODO: https://discord.gg/...
  },

  about: {
    intro: "A high-impact *ideathon* experience that brings *creative* minds together to innovate, collaborate, and shape new ideas.",
    pillars: [
      { title: "Think", text: "Think without *limits*. Innovate without *boundaries*." },
      { title: "Imagine", text: "Imagine the *future*. Build it *today*." },
      { title: "Innovate", text: "Challenge *ideas*. Engineer *solutions*." },
    ],
  },

  stats: [
    { label: "Participants", value: "+70", text: "Expected *attendees* from various *universities*." },
    { label: "Mentors", value: "+10", text: "Expert *mentors* guiding *participants*." },
    { label: "Days", value: "3", text: "Action-packed *days* of *innovation*." },
  ],

  // The navbar menu, as in the design. ("Register Now" is its own button on the right.)
  navLinks: [
    { label: "Schedule", href: "/#schedule" },
    { label: "About", href: "/#about" },
    { label: "Sponsoring", href: "/#sponsoring" },
  ],

  days: DAYS,
  schedule: DAYS[0].items,
};
