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
      <div className="mx-auto max-w-3xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          Event <span className="text-ignite">Schedule</span>
        </h2>

        <div role="tablist" aria-label="Days" className="mt-10 grid grid-cols-3 gap-3 sm:gap-8">
          {days.map((d, i) => (
            <button
              key={d.label}
              type="button"
              role="tab"
              id={`day-tab-${i}`}
              aria-selected={i === active}
              aria-controls="day-panel"
              onClick={() => setActive(i)}
              className={`rounded-full border px-4 py-2.5 text-sm font-black uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:text-base ${
                i === active
                  ? "border-[#b3200f] bg-[#5a140b] text-[#ff4a1c] shadow-[0_0_24px_rgba(232,60,28,0.25)]"
                  : "border-[#4a140c] bg-[#2a0d08] text-[#b3200f] hover:text-[#ff4a1c]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div
          id="day-panel"
          role="tabpanel"
          aria-labelledby={`day-tab-${active}`}
          className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
        >
          <ol className="space-y-5">
            {day.items.map((item, index) => (
              <li key={`${index}-${item.title}`} className="flex gap-5 border-l-2 border-ignite/60 pl-4">
                <span className="w-14 shrink-0 font-mono text-base font-bold text-ignite">{item.time}</span>
                <div>
                  <p className="text-base font-bold uppercase text-white sm:text-lg">{item.title}</p>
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
