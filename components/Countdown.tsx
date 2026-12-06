/*
 * COMPONENT: Countdown
 * OWNER: Wassim
 * BRANCH: feature/countdown
 * PURPOSE: Shows how much time is left before the event starts, updating every second.
 *
 * PROPS
 * - targetDate: the event start in ISO format (e.g. "2027-03-15T09:00:00+01:00"), from lib/event.ts.
 *
 * WHAT IT SHOULD DISPLAY
 * - 4 boxes: Days · Hours · Minutes · Seconds, ticking down every second.
 * - When the date has passed: a message like "The event has started!" instead of negative numbers.
 *
 * CONCEPTS YOU'LL PRACTICE: "use client", useState, useEffect, setInterval + clearInterval (cleanup),
 *                           Date maths, Math.floor, CSS Grid in Tailwind (grid grid-cols-4).
 *
 * DONE WHEN
 * - Numbers tick every second and are correct (check against a calculator once).
 * - No negative numbers after the date; no errors in the browser console.
 * - Leaving the page stops the timer (the useEffect returns a cleanup function).
 *
 * HINTS
 * - msLeft = new Date(targetDate).getTime() - Date.now()
 * - days = Math.floor(msLeft / (1000 * 60 * 60 * 24)), then use % for hours/minutes/seconds.
 * - Start the state as null and only calculate inside useEffect. Calculating the time
 *   directly during render gives a "hydration mismatch" error (server time ≠ browser time).
 */
"use client"; // This component will run in the browser (it needs a timer). Must stay the first line of code.

import { useEffect, useState } from "react";

type CountdownProps = {
  targetDate: string;
};

type TimeLeft = {
  finished: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function calculateTimeLeft(targetDate: string): TimeLeft {
  const msLeft = new Date(targetDate).getTime() - Date.now();

  // Date has passed: no negative numbers
  if (msLeft <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    finished: false,
    days: Math.floor(msLeft / (1000 * 60 * 60 * 24)),
    hours: Math.floor((msLeft / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((msLeft / (1000 * 60)) % 60),
    seconds: Math.floor((msLeft / 1000) % 60),
  };
}

export default function Countdown({ targetDate }: CountdownProps) {
  // null on the first render so server and browser match (no hydration error)
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(calculateTimeLeft(targetDate));

    update(); // show real numbers immediately, not after 1 second
    const id = setInterval(update, 1000);

    return () => clearInterval(id); // cleanup when leaving the page
  }, [targetDate]);

  const units = [
    { label: "Days", value: timeLeft?.days },
    { label: "Hours", value: timeLeft?.hours },
    { label: "Minutes", value: timeLeft?.minutes },
    { label: "Seconds", value: timeLeft?.seconds },
  ];

  return (
    <section className="m-4 border-2 border-dashed border-green-400 bg-green-50 p-8 text-green-900">
      <p className="text-sm font-bold">[Countdown]</p>
      <p>Counting down to: {targetDate}</p>

      {timeLeft?.finished ? (
        <p className="mt-2 text-2xl font-bold">The event has started!</p>
      ) : (
        <div className="mt-2 grid grid-cols-4 gap-2 text-center">
          {units.map(({ label, value }) => (
            <div key={label} className="rounded bg-white p-2">
              <p className="text-2xl font-bold">
                {value === undefined ? "--" : String(value).padStart(2, "0")}
              </p>
              <p className="text-xs">{label}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}