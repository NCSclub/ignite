/*
 * COMPONENT: About
 * OWNER: Fadi
 * PURPOSE: The "About Ignite" section of the design (red → gold glow from app/page.tsx), chrome shapes
 *          floating around, one intro sentence, then Think / Imagine / Innovate as a glowing
 *          timeline (components/AboutTimeline.tsx).
 *          All the text comes from lib/event.ts (EVENT.about).
 */
import Highlight from "@/components/Highlight";
import FloatingShape from "@/components/FloatingShape";
import AboutTimeline from "@/components/AboutTimeline";
import type { AboutPillar } from "@/types/event";

type AboutProps = {
  intro: string;
  pillars: AboutPillar[];
};

export default function About({ intro, pillars }: AboutProps) {
  return (
    <section id="about" className="relative scroll-mt-24 overflow-x-clip px-5 pt-24 pb-36 sm:pt-28 sm:pb-44">
      {/* Background: the red → gold glow is painted by app/page.tsx, as one layer shared with the hero. */}
      {/* Chrome shapes from the design: ring by the title, half star on the left edge, small star bottom right. */}
      <FloatingShape src="/shapes/chrome-ring.webp" width={216} height={216} depth={0.25} delay={1} rotate={-6} className="absolute top-4 right-1 w-14 sm:top-14 sm:right-[10%] sm:w-28 lg:w-32" />
      <FloatingShape src="/shapes/chrome-star-half.webp" width={180} height={359} depth={0.15} delay={3} className="absolute top-[46%] left-0 hidden w-16 sm:block lg:w-20" />
      <FloatingShape src="/shapes/chrome-star.webp" width={157} height={157} depth={0.3} delay={5} rotate={12} className="absolute right-4 bottom-10 w-16 sm:right-[16%] sm:bottom-16 sm:w-24" />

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
