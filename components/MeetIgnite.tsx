/*
 * COMPONENT: MeetIgnite
 * OWNER: Fadi
 * PURPOSE: The "Meet Ignite" cards of the design (participants, mentors, days).
 *          The numbers and text come from lib/event.ts (EVENT.stats).
 */
import Highlight from "@/components/Highlight";
import type { EventStat } from "@/types/event";

type MeetIgniteProps = {
  stats: EventStat[];
};

export default function MeetIgnite({ stats }: MeetIgniteProps) {
  return (
    <section className="px-5 py-20">
      <div className="mx-auto max-w-4xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          <span className="text-ignite">Meet</span> Ignite
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7a160c] text-[#ff5a3a]">
                  {ICONS[i % ICONS.length]}
                </span>
                <span className="text-base font-black uppercase text-white">{stat.label}</span>
              </div>
              <p className="display mt-4 text-4xl text-ignite">{stat.value}</p>
              <p className="mt-3 text-xs font-bold uppercase leading-snug text-white">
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
  className: "h-5 w-5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ICONS = [
  // people (participants)
  <svg key="people" {...iconProps}>
    <circle cx="9" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.9 0 5 2.2 5 5" />
  </svg>,
  // two people (mentors)
  <svg key="mentors" {...iconProps}>
    <circle cx="8" cy="8" r="3" />
    <circle cx="16" cy="8" r="3" />
    <path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 14h2c3.3 0 6 2.7 6 6" />
  </svg>,
  // calendar (days)
  <svg key="days" {...iconProps}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>,
];
