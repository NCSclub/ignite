/*
 * COMPONENT: Countdown
 * OWNER: Wassim
 * BRANCH: wassim   (your own branch: all your files go here)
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
"use client";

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

function FlipTile({ digit }: { digit: string }) {
  return (
    <span className="relative flex h-20 w-12 items-center justify-center rounded-lg border border-white/10 bg-linear-to-b from-neutral-800 to-neutral-900 text-5xl font-bold text-neutral-200 shadow-inner sm:h-28 sm:w-16 sm:text-7xl">
      {digit}
      <span className="absolute inset-x-0 top-1/2 h-px bg-neutral-400/60" />
    </span>
  );
}

export default function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(calculateTimeLeft(targetDate));

    update();
    const id = setInterval(update, 1000);

    return () => clearInterval(id);
  }, [targetDate]);

  const units = [
    { label: "Days", value: timeLeft?.days },
    { label: "Hours", value: timeLeft?.hours },
    { label: "Min", value: timeLeft?.minutes },
    { label: "Sec", value: timeLeft?.seconds },
  ];

  if (timeLeft?.finished) {
    return (
      <section className="p-8 text-center">
        <p className="text-3xl font-bold uppercase text-orange-500">
          The event has started!
        </p>
      </section>
    );
  }

  return (
    <section className="p-8">
      <div className="mx-auto grid max-w-3xl grid-cols-2 justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4">
        {units.map(({ label, value }) => {
          const text = value === undefined ? "--" : String(value).padStart(2, "0");
          return (
            <div key={label} className="flex flex-col items-center gap-2">
              <div className="flex gap-1">
                {text.split("").map((digit, i) => (
                  <FlipTile key={i} digit={digit} />
                ))}
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
//I deserve a cookie for finishing this!