/*
 * DATA: event.ts
 * OWNER: Salma · BRANCH: salma
 * PURPOSE: All the event's text and dates live HERE, in one place.
 *          Components receive this data through props, so to change the date,
 *          a schedule row or a link, you edit this file only (never the components).
 * TODO (team): replace every placeholder value below with the real event info.
 */
import type { EventInfo } from "@/types/event";

export const EVENT: EventInfo = {
  name: "Ignite 2027",
  tagline: "A day of talks, workshops and demos by the tech club.",
  clubName: "University Tech Club",
  location: "Main Amphitheatre, Campus",
  // ISO date WITH timezone, so the countdown is correct on every computer.
  startDate: "2027-03-15T09:00:00+01:00",
  // The same date written for humans (keep both in sync when you change the date).
  dateText: "Monday 15 March 2027, 9:00",

  navLinks: [
    { label: "Home", href: "/" },
    { label: "Schedule", href: "/#schedule" },
    { label: "Register", href: "/register" },
  ],

  schedule: [
    { time: "09:00", title: "Doors open & check-in" },
    { time: "09:30", title: "Opening talk", speaker: "Club president" },
    { time: "11:00", title: "Workshop: build your first website" },
    { time: "13:00", title: "Lunch break" },
    { time: "14:00", title: "Project demos" },
    { time: "16:30", title: "Closing & prizes" },
  ],
};
