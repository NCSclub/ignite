/*
 * COMPONENT: MeetIgnite
 * OWNER: Fadi
 * PURPOSE: "Ignite by the numbers": a title, one sentence, then the cards (participants, mentors, days).
 *          The sentence, numbers and text come from lib/event.ts (EVENT.statsIntro, EVENT.stats).
 *          The numbers count up from 0 when the cards scroll into view (components/CountUp.tsx).
 *          Colour: only the icons are orange; everything else is white (highlighted words = brighter white).
 */
import CountUp from "@/components/CountUp";
import Highlight from "@/components/Highlight";
import FloatingShape from "@/components/FloatingShape";
import { anton } from "@/lib/fonts";
import type { EventStat } from "@/types/event";

type MeetIgniteProps = {
  intro: string;
  stats: EventStat[];
};

export default function MeetIgnite({ intro, stats }: MeetIgniteProps) {
  return (
    <section className="relative overflow-x-clip px-5 pt-16 pb-20 sm:pt-20">
      {/* 3D shape from the Figma: pink swirl on the right edge. */}
      <FloatingShape src="/shapes/swirl.webp" depth={0.35} delay={3} rotate={-12} className="absolute -right-12 bottom-0 w-32 opacity-70 sm:-right-8 sm:w-52 sm:opacity-100 lg:w-64" />
      <div className="relative mx-auto max-w-4xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          <span className="text-[#f5a83c]">Ignite</span> by the numbers
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-center text-sm font-bold uppercase leading-relaxed text-white/60 sm:text-base [&_.text-ignite]:text-white">
          <Highlight text={intro} />
        </p>

        <div className="mt-12 grid gap-6 sm:mt-14 sm:grid-cols-3">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="group relative rounded-[1.25rem] border border-white/[0.14] bg-linear-to-b from-[#261f18]/85 to-[#120e0b]/90 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_50px_-20px_rgba(0,0,0,0.8)] transition-colors duration-300 hover:border-white/25 sm:min-h-60"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ff6a1f]/25 bg-[#ff6a1f]/10 text-[#ff6a1f]">
                  {ICONS[i % ICONS.length]}
                </span>
                <span className="text-base font-black uppercase tracking-wide text-white">{stat.label}</span>
              </div>
              <p className={`${anton.className} mt-6 text-6xl leading-none text-white sm:text-7xl`}>
                <CountUp value={stat.value} />
              </p>
              <p className="mt-4 text-xs font-bold uppercase leading-snug text-white/55 sm:text-[0.8rem] [&_.text-ignite]:text-white">
                <Highlight text={stat.text} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const iconProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  className: "h-6 w-6",
  fill: "currentColor",
};

const ICONS = [
  // a group of people (participants)
  <svg key="people" {...iconProps}>
    <circle cx="12" cy="6.5" r="3" />
    <circle cx="5" cy="9" r="2.3" />
    <circle cx="19" cy="9" r="2.3" />
    <path d="M6.5 20a5.5 5.5 0 0 1 11 0Z" />
    <path d="M1 19.5a4 4 0 0 1 5.6-3.7A7 7 0 0 0 5 19.5ZM23 19.5a4 4 0 0 0-5.6-3.7 7 7 0 0 1 1.6 3.7Z" />
  </svg>,
  // two people (mentors)
  <svg key="mentors" {...iconProps}>
    <circle cx="8.5" cy="8" r="3.3" />
    <circle cx="16" cy="8" r="3" />
    <path d="M2 20a6.5 6.5 0 0 1 13 0Z" />
    <path d="M16.5 13.2A6 6 0 0 1 22 20h-5.2a8 8 0 0 0-2.4-6.3 5.5 5.5 0 0 1 2.1-.5Z" />
  </svg>,
  // calendar (days)
  <svg key="days" {...iconProps}>
    <rect x="7" y="2" width="2" height="4" rx="1" />
    <rect x="15" y="2" width="2" height="4" rx="1" />
    <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3Z" />
    <path fillRule="evenodd" d="M3 10.5h18V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm3 2.5h2.5v2.5H6Zm4.75 0h2.5v2.5h-2.5Zm4.75 0H18v2.5h-2.5ZM6 17.5h2.5V20H6Zm4.75 0h2.5V20h-2.5Z" />
  </svg>,
];
