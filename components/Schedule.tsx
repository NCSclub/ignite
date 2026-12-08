/*
 * COMPONENT: Schedule
 * OWNER: Salma · BRANCH: salma   (Day tabs + design look added by Fadi to match the club's design)
 * PURPOSE: "Event Schedule": one tab per day (Day 1 / Day 2 / Day 3), and the selected day's programme.
 *
 * PROPS
 * - days: the days from lib/event.ts (type ScheduleDay in types/event.ts).
 *
 * DONE WHEN
 * - Adding a row or a day in lib/event.ts shows up here without touching this file.
 * - The navbar link "/#schedule" scrolls to this section (keep id="schedule").
 *
 * HINTS
 * - Two rows can share a time (or have none), so the key uses the position + title.
 * - "use client" is needed because clicking a tab changes state (useState).
 */
"use client";

import { useState } from "react";
import type { ScheduleDay } from "@/types/event";

type ScheduleProps = {
  days: ScheduleDay[];
};

export default function Schedule({ days }: ScheduleProps) {
  const [active, setActive] = useState(0);
  const day = days[active];

  return (
    <section id="schedule" className="scroll-mt-24 px-5 py-20">
      <div className="mx-auto max-w-4xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          Event <span className="text-ignite">Schedule</span>
        </h2>

        {/* --gap = space between tabs. The orange "indicator" pill slides under the selected day. */}
        <div
          role="tablist"
          aria-label="Days"
          className="relative mt-10 grid grid-cols-3 gap-(--gap) [--gap:0.75rem] sm:[--gap:3rem]"
        >
          <span
            aria-hidden="true"
            className="tab-indicator absolute inset-y-0 left-0 rounded-full border border-[#8a2410] bg-[#4a170c] shadow-[0_0_28px_rgba(232,60,28,0.3)]"
            style={{
              width: `calc((100% - ${days.length - 1} * var(--gap)) / ${days.length})`,
              transform: `translateX(calc(${active} * (100% + var(--gap))))`,
            }}
          />
          {days.map((d, i) => (
            <button
              key={d.label}
              type="button"
              role="tab"
              id={`day-tab-${i}`}
              aria-selected={i === active}
              aria-controls="day-panel"
              onClick={() => setActive(i)}
              className={`relative rounded-full border px-3 py-3 text-base font-black uppercase transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:text-2xl ${
                i === active
                  ? "border-transparent text-[#ff3a1c]"
                  : "border-[#5a1a0e] bg-[#2e0f08] text-[#d42a18] hover:text-[#ff3a1c]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Times on the left, an orange line, titles on the right (like the design). */}
        <div
          id="day-panel"
          role="tabpanel"
          aria-labelledby={`day-tab-${active}`}
          className="spotlight mt-12 rounded-2xl border border-white/10 bg-linear-to-b from-white/[0.06] to-white/[0.02] px-4 py-10 sm:px-16 sm:py-16"
        >
          {day.date && (
            <p className="mb-8 text-center text-xs font-bold uppercase tracking-[0.2em] text-neutral-400 sm:mb-10 sm:text-sm">
              {day.date}
            </p>
          )}
          {/* key={active}: changing day re-plays the line + rows animation. */}
          <ol key={active} className="line-draw relative space-y-6 before:absolute before:inset-y-0 before:left-[4.5rem] before:w-0.5 before:bg-ignite/80 sm:before:left-[6.5rem]">
            {day.items.map((item, index) => (
              <li
                key={`${index}-${item.title}`}
                className="row-in flex items-baseline gap-6 sm:gap-10"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <span className="w-12 shrink-0 text-right text-lg font-bold text-ignite tabular-nums sm:w-16 sm:text-2xl">
                  {item.time}
                  {item.end && (
                    <span className="block text-xs font-bold text-neutral-500 sm:text-sm">
                      <span className="sr-only">to </span>– {item.end}
                    </span>
                  )}
                </span>
                <div className="pl-4 sm:pl-8">
                  <p className="display text-lg text-white sm:text-2xl">{item.title}</p>
                  {item.speaker && <p className="text-sm text-neutral-400">{item.speaker}</p>}
                  {item.description && <p className="mt-1 text-sm text-neutral-400">{item.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
