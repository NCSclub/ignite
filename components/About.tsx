/*
 * COMPONENT: About
 * OWNER: Fadi
 * PURPOSE: The "About Ignite" section of the design (red → gold gradient):
 *          one intro sentence, then Think / Imagine / Innovate as a glowing
 *          timeline (components/AboutTimeline.tsx).
 *          All the text comes from lib/event.ts (EVENT.about).
 */
import Highlight from "@/components/Highlight";
import AboutTimeline from "@/components/AboutTimeline";
import type { AboutPillar } from "@/types/event";

type AboutProps = {
  intro: string;
  pillars: AboutPillar[];
};

export default function About({ intro, pillars }: AboutProps) {
  return (
    <section id="about" className="relative scroll-mt-24 overflow-x-clip px-5 pt-24 pb-36 sm:pt-28 sm:pb-44">
      {/* The design's About gradient: red top left → gold bottom right (".glow-about" in app/globals.css). */}
      <div aria-hidden="true" className="sec-glow glow-about" />

      <div className="relative mx-auto max-w-5xl">
        <h2 className="display text-center text-5xl text-white sm:text-6xl">
          About <span className="text-[#f5a83c]">Ignite</span>
        </h2>
        <p className="mx-auto mt-14 max-w-2xl text-center text-sm font-bold uppercase leading-relaxed text-white sm:mt-10 sm:text-base">
          <Highlight text={intro} />
        </p>

        <AboutTimeline pillars={pillars} />
      </div>
    </section>
  );
}
