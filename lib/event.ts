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
      { time: "17:00", end: "17:30", title: "Check-in and registration" },
      { time: "17:30", end: "18:30", title: "Opening ceremony and challenge presentation" },
      { time: "18:30", end: "20:00", title: "Workshop" },
      { time: "20:00", end: "21:00", title: "Dinner" },
      { time: "21:00", end: "00:00", title: "Project work and mentoring" },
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

  statsIntro: "Three days to turn *ideas* into *solutions*, with *mentors* at your side and plenty of *challenges* to crack.",

  stats: [
    { label: "Participants", value: "+70", text: "Expected *attendees* from various *universities*." },
    { label: "Mentors", value: "+10", text: "Expert *mentors* guiding *participants*." },
    { label: "Days", value: "3", text: "Action-packed *days* of *innovation*." },
  ],

  // The navbar menu, as in the design. ("Register Now" is its own button on the right.)
  navLinks: [
    { label: "Schedule", href: "/#schedule" },
    { label: "About", href: "/#about" },
    { label: "FAQ", href: "/#faq" },
    { label: "Sponsoring", href: "/#sponsoring" },
  ],

  // The questions the club's past events (NCS Hack, Elevate, Arena) got the most, answered for Ignite.
  faq: [
    {
      question: "What is Ignite?",
      answer: "Ignite is a *3-day ideathon* by Numidia Computer Society. Teams get a challenge, turn an idea into a solution with the help of mentors, then *pitch it to a jury*.",
    },
    {
      question: "When and where does it take place?",
      answer: "From *Thursday 17 to Saturday 19 December 2026* at Numidia Institute of Technology. Check-in opens Thursday at *17:00* and the event ends Saturday at *14:00*.",
    },
    {
      question: "Who can participate?",
      answer: "Any *student*, from any university and any major. You don't need to be an expert: curiosity and the will to build are enough.",
    },
    {
      question: "Is it free?",
      answer: "Yes, entry is *free*. You just need to register before the event.",
    },
    {
      question: "How do I register?",
      answer: "Fill the form on the *Register* page. Each person registers on their own; teammates type the *same team name* so we can group you.",
    },
    {
      question: "Do I need a team?",
      answer: "Teams are *2 to 4 people*. No team yet? Register solo and the organizers will help you *join a team* at the start of the event.",
    },
    {
      question: "What will we work on?",
      answer: "The challenge is revealed at the *opening ceremony* on Thursday. It's an ideathon: what counts is a strong idea, a clear solution and a *convincing pitch*.",
    },
    {
      question: "How do we submit our project?",
      answer: "On Saturday between *09:00 and 09:30*, the team lead sends the project on the *Submit* page (with the same email used to register). Final pitches start at *10:00*.",
    },
    {
      question: "Are food and drinks provided?",
      answer: "Yes. *Dinners, breakfasts, lunches* and *night snacks* are all on the schedule. Work continues through the night.",
    },
    {
      question: "What should I bring?",
      answer: "Your *laptop and charger*, your *student ID*, and anything you need to stay comfortable during the nights.",
    },
    {
      question: "Are there prizes?",
      answer: "Yes. Winners are announced and *awarded* at the closing ceremony on Saturday.",
    },
  ],

  days: DAYS,
  schedule: DAYS[0].items,
};
