/*
 * PAGE: Landing page (app/page.tsx), URL: "/"
 * OWNER: Manar
 * BRANCH: manar   (your own branch: all your files go here)
 * PURPOSE: Puts the landing sections together, in order: Hero, Countdown, Schedule.
 *          (Navbar and Footer are NOT here: they come from app/layout.tsx and wrap every page.)
 *
 * PROPS
 * - None that we use. Next.js gives every page "params" and "searchParams";
 *   PageProps<"/"> is their type (created by Next.js, no import needed).
 *
 * WHAT IT SHOULD DISPLAY
 * - The 3 sections one under the other, with nice spacing, using data from lib/event.ts.
 *
 * CONCEPTS YOU'LL PRACTISE: composing components, passing props, importing with "@/".
 *
 * DONE WHEN
 * - The page shows Hero → Countdown → Schedule, all with real data from lib/event.ts.
 * - This file stays SHORT: the design work happens inside each component, not here.
 *
 * HINTS
 * - Each section owner works in components/; this file only changes if a section is added or moved.
 */
import Hero from "@/components/Hero";
import Countdown from "@/components/Countdown";
import Schedule from "@/components/Schedule";
import { EVENT } from "@/lib/event";

export type HomePageProps = PageProps<"/">;

export default function HomePage() {
  return (
    <>
      <Hero
        title={EVENT.name}
        tagline={EVENT.tagline}
        dateText={EVENT.dateText}
        location={EVENT.location}
        ctaHref="/register"
        ctaLabel="Register Now"
      />
      <Countdown targetDate={EVENT.startDate} />
      <Schedule items={EVENT.schedule} />
    </>
  );
}
