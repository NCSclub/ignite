/*
 * PAGE: Landing page (app/page.tsx), URL: "/"
 * OWNER: Manar
 * BRANCH: manar   (your own branch: all your files go here)
 * PURPOSE: Puts the landing sections together, in the order of the club's design.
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
import About from "@/components/About";
import MeetIgnite from "@/components/MeetIgnite";
import Schedule from "@/components/Schedule";
import Faq from "@/components/Faq";
import Sponsoring from "@/components/Sponsoring";
import Reveal from "@/components/Reveal";
import Spotlight from "@/components/Spotlight";
import { EVENT } from "@/lib/event";

export type HomePageProps = PageProps<"/">;

// Order = the club's design: Hero (with the countdown inside) → About → Meet Ignite → Schedule → FAQ → Sponsoring.
export default function HomePage() {
  return (
    <>
      <Spotlight />
      {/* Hero + About sit on ONE background layer (".glow-home" in app/globals.css): gold left / red right
          behind the hero, then red left / gold right behind About, all blending into each other, so there
          is no line between the two sections. It fades out at the bottom into the site background. */}
      <div className="relative">
      <div aria-hidden="true" className="glow-bg glow-home pointer-events-none absolute inset-x-0 -top-40 bottom-0 [mask-image:linear-gradient(to_bottom,black_calc(100%-12rem),transparent)]" />
      <Hero
        title={EVENT.name}
        tagline={EVENT.tagline}
        subtitle={EVENT.subtitle}
        ctaHref="/register"
        ctaLabel="Register Now"
      >
        <Countdown targetDate={EVENT.startDate} />
      </Hero>
      <Reveal><About intro={EVENT.about.intro} pillars={EVENT.about.pillars} /></Reveal>
      </div>
      <Reveal><MeetIgnite intro={EVENT.statsIntro} stats={EVENT.stats} /></Reveal>
      <Reveal><Schedule days={EVENT.days} /></Reveal>
      <Reveal><Faq items={EVENT.faq} email={EVENT.contact.email} /></Reveal>
      <Reveal><Sponsoring email={EVENT.contact.email} /></Reveal>
    </>
  );
}
