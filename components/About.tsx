/*
 * COMPONENT: About
 * OWNER: Fadi
 * PURPOSE: The "About Ignite" section of the design: one intro sentence, then
 *          Think / Imagine / Innovate blocks placed left, right, left (stacked on phones),
 *          each with a big outlined number (01, 02, 03). They slide in one after another.
 *          All the text comes from lib/event.ts (EVENT.about).
 */
import Highlight from "@/components/Highlight";
import Reveal from "@/components/Reveal";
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
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm font-bold uppercase leading-relaxed text-white sm:text-base">
          <Highlight text={intro} />
        </p>

        <ol className="mt-14 sm:mt-16 sm:space-y-16">
          {pillars.map((pillar, i) => (
            <li
              key={pillar.title}
              className={`border-t border-white/10 py-8 first:border-t-0 first:pt-0 sm:border-t-0 sm:py-0 ${i % 2 === 1 ? "sm:ml-[50%]" : "sm:mr-[50%]"}`}
            >
              <Reveal delay={i * 120} className="flex items-start gap-5 sm:gap-6">
                {/* Big outlined number: only the orange outline of the digits is drawn. */}
                <span
                  aria-hidden="true"
                  className="display shrink-0 text-6xl text-transparent [-webkit-text-stroke:1.5px_var(--ignite)] sm:text-7xl"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pt-1">
                  <h3 className="display text-3xl text-[#b3200f] underline decoration-2 underline-offset-4 sm:text-4xl">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 max-w-xs text-sm font-bold uppercase leading-snug text-white sm:text-base">
                    <Highlight text={pillar.text} />
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
