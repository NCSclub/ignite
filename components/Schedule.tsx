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
import { anton } from "@/lib/fonts";
import type { ScheduleDay } from "@/types/event";

type ScheduleProps = {
  days: ScheduleDay[];
};

/** "Thursday 17 December 2026" → "Thu 17 Dec" (shown under each day tab). */
function shortDate(date?: string) {
  if (!date) return "";
  const [weekday, day, month] = date.split(" ");
  return [weekday?.slice(0, 3), day, month?.slice(0, 3)].filter(Boolean).join(" ");
}

export default function Schedule({ days }: ScheduleProps) {
  const [active, setActive] = useState(0);
  const day = days[active];

  return (
    <section id="schedule" className="relative scroll-mt-24 px-5 py-20 sm:py-24">
      {/* The design's gradient, mirrored: orange on the left → red on the right (".glow-schedule" in app/globals.css). */}
      <div aria-hidden="true" className="sec-glow glow-schedule" />
      <div className="relative mx-auto max-w-4xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          Event <span className="text-[#f5a83c]">Schedule</span>
        </h2>

        {/* Day tabs, styled like the form's Yes / No choices. --gap = space between tabs.
            The lit box ("indicator", with the ember edge) slides under the selected day. */}
        <div
          role="tablist"
          aria-label="Days"
          className="relative mt-10 grid grid-cols-3 gap-(--gap) [--gap:0.5rem] sm:mt-12 sm:[--gap:1.25rem]"
        >
          <span
            aria-hidden="true"
            className="sched-indicator tab-indicator absolute inset-y-0 left-0"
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
              className="sched-tab relative flex flex-col items-center gap-1 rounded-[0.875rem] px-2 py-3 sm:py-4"
            >
              <span className="text-base font-black uppercase sm:text-xl">{d.label}</span>
              {d.date && <span className="text-[11px] font-semibold tracking-wide opacity-70 sm:text-xs">{shortDate(d.date)}</span>}
            </button>
          ))}
        </div>

        {/* The day's programme on a warm glass panel (like the registration form). */}
        <div
          id="day-panel"
          role="tabpanel"
          aria-labelledby={`day-tab-${active}`}
          className="relative mt-8 overflow-hidden rounded-3xl border border-white/[0.1] bg-[#120e0a]/80 px-5 py-9 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] sm:mt-10 sm:px-14 sm:py-12"
        >
          {/* The ember edge along the top of the panel. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-0 h-px bg-(image:--ember) shadow-[0_0_14px_1px_rgba(255,80,30,0.45)]" />

          {day.date && (
            <p className="mb-8 text-center text-sm font-semibold text-white/60 sm:mb-10 sm:text-base">{day.date}</p>
          )}

          {/* Times on the left (Anton, like the countdown), a thin ember line with a node per row, titles on the right.
              key={active}: changing day re-plays the line + rows animation. */}
          <ol key={active} className="sched-list line-draw relative space-y-7 sm:space-y-8">
            {day.items.map((item, index) => (
              <li
                key={`${index}-${item.title}`}
                className="row-in relative grid grid-cols-[3.75rem_1fr] items-baseline gap-x-7 sm:grid-cols-[5.5rem_1fr] sm:gap-x-12"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <span className="text-right tabular-nums">
                  <span className={`${anton.className} block text-xl leading-none text-white sm:text-[1.7rem]`}>{item.time}</span>
                  {item.end && (
                    <span className="mt-1 block text-xs font-semibold text-white/40 sm:text-sm">
                      <span className="sr-only">to </span>– {item.end}
                    </span>
                  )}
                </span>
                <span aria-hidden="true" className="sched-node" />
                <div>
                  <p className="display text-lg text-white sm:text-2xl">{item.title}</p>
                  {item.speaker && <p className="mt-1 text-sm text-white/55">{item.speaker}</p>}
                  {item.description && <p className="mt-1 text-sm text-white/55">{item.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
