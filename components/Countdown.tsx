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
 * CONCEPTS YOU'LL PRACTISE: "use client", useState, useEffect, setInterval + clearInterval (cleanup),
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

type CountdownProps = {
  targetDate: string;
};

export default function Countdown({ targetDate }: CountdownProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real countdown.
  return (
    <section className="m-4 border-2 border-dashed border-green-400 bg-green-50 p-8 text-green-900">
      <p className="text-sm font-bold">[Countdown]</p>
      <p>Counting down to: {targetDate}</p>
      <div className="mt-2 grid grid-cols-4 gap-2 text-center">
        {["Days", "Hours", "Minutes", "Seconds"].map((unit) => (
          <div key={unit} className="rounded bg-white p-2">
            <p className="text-2xl font-bold">--</p>
            <p className="text-xs">{unit}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
