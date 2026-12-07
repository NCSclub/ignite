/*
 * COMPONENT: Hero
 * OWNER: Fadi (was Rayan; Rayan now owns the Footer only) · BRANCH: fadi
 * PURPOSE: The big first section of the landing page: what it is, when, where,
 *          and the two main buttons (Register Now, Submit your project).
 *
 * PROPS (all come from lib/event.ts through app/page.tsx)
 * - title, tagline, dateText, location, ctaHref, ctaLabel: same as before, so app/page.tsx doesn't change.
 * - kind, organizer: optional small line above the title ("3-day hackathon · Numidia Computer Society").
 * - secondaryHref, secondaryLabel: optional second button.
 */
import Link from "next/link";
import { EVENT } from "@/lib/event";

type HeroProps = {
  title: string;
  tagline: string;
  dateText: string;
  location: string;
  ctaHref: string;
  ctaLabel: string;
  kind?: string;
  organizer?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

/** Puts the word "ignite" of the tagline in orange: "Where ideas IGNITE innovation". */
function Tagline({ text }: { text: string }) {
  const parts = text.split(/(ignite)/i);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === "ignite" ? (
          <span key={i} className="text-orange-500">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function Hero({
  title,
  tagline,
  dateText,
  location,
  ctaHref,
  ctaLabel,
  kind = EVENT.kind,
  organizer = EVENT.clubName,
  secondaryHref = "/submit",
  secondaryLabel = "Submit your project",
}: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden px-5 pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Orange glow behind the title. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600/20 blur-[120px] sm:h-[720px] sm:w-[720px]"
      />

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <p className="rounded-full border border-orange-700/60 bg-[#2a1008]/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-orange-400 sm:text-sm">
          {kind} · {organizer}
        </p>

        <h1 className="mt-6 bg-linear-to-b from-[#ffb36b] via-orange-500 to-[#b8340c] bg-clip-text text-7xl font-black uppercase leading-none tracking-tight text-transparent drop-shadow-[0_8px_40px_rgba(232,96,28,0.35)] sm:text-8xl md:text-9xl">
          {title}
        </h1>

        <p className="mt-5 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
          <Tagline text={tagline} />
        </p>

        <div className="mt-6 flex flex-col items-center gap-2 text-base text-neutral-300 sm:flex-row sm:gap-6 sm:text-lg">
          <span className="flex items-center gap-2">
            <CalendarIcon /> {dateText}
          </span>
          <span className="flex items-center gap-2">
            <PinIcon /> {location}
          </span>
        </div>

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
          <Link
            href={ctaHref}
            className="w-full rounded-full bg-linear-to-r from-orange-500 to-[#d9480f] px-10 py-4 text-lg font-black uppercase tracking-wide text-white shadow-[0_10px_40px_rgba(232,96,28,0.45)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:w-auto"
          >
            {ctaLabel}
          </Link>
          <Link
            href={secondaryHref}
            className="w-full rounded-full border border-orange-700 bg-[#2a1008]/70 px-10 py-4 text-lg font-bold uppercase tracking-wide text-orange-400 transition hover:bg-[#3a160b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:w-auto"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-orange-500" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-orange-500" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
