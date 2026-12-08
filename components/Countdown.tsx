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

import { useEffect, useState, type CSSProperties } from "react";

import FireBurst from "@/components/FireBurst";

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

/** One digit on a "flip clock" card: lighter top half, darker bottom half, hinge line in the middle. */
function FlipTile({ digit, index }: { digit: string; index: number }) {
  return (
    <span style={{ "--i": index } as CSSProperties} className="flip-tile relative flex h-[calc(var(--tile)*1.4)] w-(--tile) items-center justify-center overflow-hidden rounded-md border border-white/10 bg-linear-to-b from-[#2a2a2a] from-50% to-[#1a1a1a] to-50% text-[calc(var(--tile)*0.78)] leading-none font-bold tabular-nums text-neutral-100 shadow-[0_6px_16px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] sm:h-24 sm:w-16 sm:rounded-lg sm:text-6xl lg:h-28 lg:w-[72px] lg:text-7xl">
      {/* key={digit}: a new digit = a new element, so the flip animation plays again. */}
      <span key={digit} className="flip-digit">{digit}</span>
      {/* hinge */}
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px -translate-y-px bg-black/70" />
      <span aria-hidden="true" className="absolute top-1/2 -left-px h-1.5 w-1 -translate-y-1/2 rounded-r-sm bg-black/80 sm:h-2.5 sm:w-1.5" />
      <span aria-hidden="true" className="absolute top-1/2 -right-px h-1.5 w-1 -translate-y-1/2 rounded-l-sm bg-black/80 sm:h-2.5 sm:w-1.5" />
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

  // First visit only: when the intro's paper burns away, the clock catches fire, races down
  // from ~47 days too many to the real time in 1.7 s, then bursts. (components/IntroBurn.tsx)
  const [spin, setSpin] = useState<TimeLeft | null>(null);
  const [heat, setHeat] = useState<"hot" | "burst" | null>(null);
  useEffect(() => {
    if (document.documentElement.dataset.intro !== "playing") return;
    let frame = 0;
    let cool: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      const target = new Date(targetDate).getTime();
      const extra = (47 * 24 + 13) * 3600 * 1000 + 41 * 60 * 1000;
      const DURATION = 1700;
      const t0 = performance.now();
      setHeat("hot");
      const tick = (now: number) => {
        const t = Math.min((now - t0) / DURATION, 1);
        const eased = 1 - Math.pow(1 - t, 4); // very fast first, then brakes onto the real time
        setSpin(fromMs(target - Date.now() + extra * (1 - eased)));
        if (t < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          setSpin(null);
          setHeat("burst");
          cool = setTimeout(() => setHeat(null), 1500);
        }
      };
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("ignite:intro-reveal", run, { once: true });
    return () => {
      window.removeEventListener("ignite:intro-reveal", run);
      cancelAnimationFrame(frame);
      clearTimeout(cool);
    };
  }, [targetDate]);

  // spin = the fast "flaming" count right after the first-visit intro (null the rest of the time).
  const shown = spin ?? timeLeft;
  const units = [
    { label: "Days", value: shown?.days },
    { label: "Hours", value: shown?.hours },
    { label: "Min", value: shown?.minutes },
    { label: "Sec", value: shown?.seconds },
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
    <section aria-label="Countdown to the event" className={`relative overflow-x-clip py-6 sm:py-8 ${heat === "hot" ? "cd-hot" : ""} ${heat === "burst" ? "cd-burst" : ""}`}>
      {heat === "burst" && (
        <>
          <span aria-hidden="true" className="cd-flash" />
          <span aria-hidden="true" className="cd-ring" />
          <span aria-hidden="true" className="cd-ring cd-ring-2" />
        </>
      )}
      <p className="sr-only">{spoken}</p>
      {/* One row on every screen: DD : HH : MM : SS */}
      {/* --tile = digit card width: shrinks with the phone screen so the 4 units always fit on one line. */}
      <div aria-hidden="true" className="cd-row relative mx-auto flex w-fit items-start justify-center gap-1 [--tile:min(2.5rem,calc((100vw-6rem)/8))] sm:gap-4 lg:gap-6">
        {units.map(({ label, value }, i) => {
          const text = value === undefined ? "--" : String(value).padStart(2, "0");
          return (
            <div key={label} className="flex items-start gap-1 sm:gap-4 lg:gap-6">
              {i > 0 && (
                <span className="flex h-[calc(var(--tile)*1.4)] w-1.5 items-center justify-center text-lg font-bold text-ignite/70 sm:h-24 sm:w-auto sm:text-4xl lg:h-28">:</span>
              )}
              <div className="flex flex-col items-center gap-2 sm:gap-3">
                <div className="flex gap-0.5 sm:gap-1">
                  {text.split("").map((digit, d) => (
                    <FlipTile key={d} digit={digit} index={i * 2 + d} />
                  ))}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ignite sm:text-xs">
                  {label}
                </span>
              </div>
            </div>
          );
        })}
        {heat && <FireBurst mode={heat} />}
      </div>
    </section>
  );
}
//I deserve a cookie for finishing this!
