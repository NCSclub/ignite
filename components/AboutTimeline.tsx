/*
 * COMPONENT: AboutTimeline
 * OWNER: Fadi
 * PURPOSE: Think / Imagine / Innovate as a glowing timeline (the "1 2 3" of the About section).
 *          A vertical line in the hero's gold → red; each step is a round node with its number
 *          (Anton, like the countdown) linked to a quiet dark box holding a big word and its sentence.
 *          While you scroll, the line "ignites" downwards. When the fire reaches a step, its word,
 *          drawn as a cold outline until then, fills with fire from the bottom up. Each step burns
 *          hotter than the one before: Think gold, Imagine orange, Innovate red (spark → flame → blaze).
 *          Desktop: the line runs down the middle and the boxes zigzag left / right / left. Phone: the line is on the left and the steps sit to its right.
 *          People who turned on "reduce motion" get everything lit straight away.
 *          Styles: ".tl-*" in app/globals.css.
 */
"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Highlight from "@/components/Highlight";
import { anton } from "@/lib/fonts";
import type { AboutPillar } from "@/types/event";

// How hot each step burns: [bottom of the fire, top of the fire, glow].
const HEAT = [
  ["#f08a1c", "#ffd98a", "rgb(245 168 60 / 0.4)"], // Think: gold
  ["#ff4a14", "#ffb347", "rgb(255 90 30 / 0.45)"], // Imagine: orange
  ["#c8120a", "#ff6a1f", "rgb(227 27 14 / 0.5)"], // Innovate: red
];

// The embers that fly off a word when it catches fire: where along the word, sideways drift, delay.
const SPARKS = [
  ["8%", "-10px", "0ms"],
  ["22%", "6px", "120ms"],
  ["37%", "-4px", "40ms"],
  ["51%", "12px", "200ms"],
  ["64%", "-8px", "90ms"],
  ["78%", "8px", "160ms"],
  ["92%", "-6px", "60ms"],
];

export default function AboutTimeline({ pillars }: { pillars: AboutPillar[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(".tl-item"));
    const lightAll = () => {
      list.style.setProperty("--p", "1");
      items.forEach((li) => (li.dataset.lit = ""));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return lightAll();

    const nodes = items.map((li) => li.querySelector<HTMLElement>(".tl-node"));
    // The line overhangs the list by 2.5rem at the top and the bottom (see .tl-track in globals.css).
    const overhang = () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 2.5;
    let extra = overhang();

    let frame = 0;
    const update = () => {
      frame = 0;
      // 1) Measure everything first (reading only)...
      const box = list.getBoundingClientRect();
      const nodeCenters = nodes.map((n) => {
        if (!n) return Infinity;
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2 - box.top;
      });
      // The fire's tip is at 60% of the screen height: how far down the list has it got? (0 → 1)
      const tip = window.innerHeight * 0.6 - box.top;
      const p = Math.min(1, Math.max(0, tip / box.height));
      // 2) ...then write, once. The line and its flame head move with transforms only (smooth on phones).
      list.style.setProperty("--p", p.toFixed(4));
      list.style.setProperty("--tip", `${(p * (box.height + 2 * extra)).toFixed(1)}px`);
      // The flame head only shows while the fire is on its way down.
      if (p > 0 && p < 1) list.dataset.burning = "";
      else delete list.dataset.burning;
      items.forEach((li, i) => {
        if (nodeCenters[i] <= tip) li.dataset.lit = "";
        else delete li.dataset.lit;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Only follow the scroll while the timeline is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener("scroll", schedule, { passive: true });
      else window.removeEventListener("scroll", schedule);
      schedule();
    });
    observer.observe(list);
    const onResize = () => {
      extra = overhang();
      schedule();
    };
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol ref={ref} className="tl relative mt-28 space-y-12 sm:mt-24 md:space-y-10">
      {/* The line: a faint dashed track, and the glowing part that fills it while you scroll. */}
      <span aria-hidden="true" className="tl-track" />
      <span aria-hidden="true" className="tl-fill" />
      <span aria-hidden="true" className="tl-head" />

      {pillars.map((pillar, i) => {
        const right = i % 2 === 1; // desktop: 2nd step on the right of the line
        const [heatLow, heatHigh, heatGlow] = HEAT[i % HEAT.length];
        return (
          <li
            key={pillar.title}
            style={{ "--heat-low": heatLow, "--heat-high": heatHigh, "--heat-glow": heatGlow } as CSSProperties}
            className="tl-item relative grid grid-cols-[3.5rem_1fr] items-start gap-x-5 md:grid-cols-[1fr_8rem_1fr] md:gap-x-0"
          >
            {/* Node on the line + the short link to its word. */}
            <div className={`tl-hub relative col-start-1 row-start-1 mt-6 md:col-start-2 md:mt-8 ${right ? "tl-hub-right" : "tl-hub-left"}`}>
              <span aria-hidden="true" className={`${anton.className} tl-node`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="tl-link" />
            </div>

            <div
              className={`tl-step tl-box col-start-2 row-start-1 w-full max-w-md ${right ? "md:col-start-3 md:justify-self-start" : "md:col-start-1 md:justify-self-end"}`}
            >
              <div className="relative inline-block">
                <h3 className="tl-word display text-[2.9rem] sm:text-6xl lg:text-7xl">{pillar.title}</h3>
                <span aria-hidden="true" className="tl-sparks">
                  {SPARKS.map(([x, dx, d]) => (
                    <i key={x} style={{ "--x": x, "--dx": dx, "--d": d } as CSSProperties} />
                  ))}
                </span>
              </div>
              <p
                className="tl-text mt-3 max-w-xs text-sm font-bold uppercase leading-snug text-white/55 sm:text-base"
              >
                <Highlight text={pillar.text} />
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
