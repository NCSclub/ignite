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
  return fromMs(new Date(targetDate).getTime() - Date.now());
}

function fromMs(msLeft: number): TimeLeft {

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

/** One digit on a dark "flip clock" card, in the big condensed font of the titles. */
function FlipTile({ digit }: { digit: string }) {
  return (
    <span className="display relative flex h-[calc(var(--tile)*1.55)] w-(--tile) items-center justify-center overflow-hidden rounded-md border border-white/10 bg-linear-to-b from-[#1c1c1c] to-[#0a0a0a] text-[calc(var(--tile)*1.3)] tabular-nums text-white shadow-[0_8px_20px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)] sm:rounded-lg">
      {/* key={digit}: a new digit = a new element, so the flip animation plays again. */}
      <span key={digit} className="flip-digit">{digit}</span>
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
        <p className="display text-4xl text-ignite">The event has started!</p>
      </section>
    );
  }

  // Read out once for screen readers (the ticking tiles are hidden from them).
  const spoken = timeLeft
    ? `${timeLeft.days} days, ${timeLeft.hours} hours and ${timeLeft.minutes} minutes left`
    : "Countdown loading";

  return (
    <section aria-label="Countdown to the event" className="relative overflow-x-clip py-6 sm:py-8">
      <p className="sr-only">{spoken}</p>
      {/* One row on every screen: DD HH MM SS, each pair crossed by one thin split line, like the design. */}
      {/* --tile = digit card width: shrinks with the phone screen so the 4 pairs always fit on one line. */}
      <div aria-hidden="true" className="mx-auto flex w-fit items-start justify-center gap-3 [--tile:min(2.6rem,calc((100vw-7.5rem)/8))] sm:gap-4 sm:[--tile:3.25rem] lg:gap-5 lg:[--tile:3.75rem]">
        {units.map(({ label, value }) => {
          const text = value === undefined ? "--" : String(value).padStart(2, "0");
          return (
            <div key={label} className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="relative flex gap-1">
                {text.split("").map((digit, d) => (
                  <FlipTile key={d} digit={digit} />
                ))}
                <span className="absolute inset-x-[-3px] top-1/2 h-px bg-white/55" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45 sm:text-[11px]">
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
