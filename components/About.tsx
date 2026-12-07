/*
 * COMPONENT: About
 * OWNER: Fadi
 * PURPOSE: The "About Ignite" section of the design: one intro sentence, then
 *          Think / Imagine / Innovate blocks placed left, right, left.
 *          All the text comes from lib/event.ts (EVENT.about).
 */
import Highlight from "@/components/Highlight";
import type { AboutPillar } from "@/types/event";

type AboutProps = {
  intro: string;
  pillars: AboutPillar[];
};

export default function About({ intro, pillars }: AboutProps) {
  return (
    <section id="about" className="scroll-mt-24 px-5 py-20">
      <div className="mx-auto max-w-5xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          About <span className="text-ignite">Ignite</span>
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm font-bold uppercase leading-relaxed text-white sm:text-base">
          <Highlight text={intro} />
        </p>

        <div className="mt-16 space-y-14 sm:space-y-16">
          {pillars.map((pillar, i) => (
            <div key={pillar.title} className={i % 2 === 1 ? "sm:ml-[50%]" : "sm:mr-[50%]"}>
              <h3 className="display text-2xl text-[#b3200f] underline decoration-2 underline-offset-4 sm:text-3xl">
                {pillar.title}
              </h3>
              <p className="mt-3 max-w-xs text-sm font-bold uppercase leading-snug text-white sm:text-base">
                <Highlight text={pillar.text} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
