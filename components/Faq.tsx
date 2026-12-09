/*
 * COMPONENT: Faq
 * OWNER: Fadi
 * PURPOSE: "Frequently asked questions": one row per question, tap to open the answer (one open at a time).
 *          Questions come from lib/event.ts (EVENT.faq); words between *stars* are orange.
 */
"use client";

import { useState } from "react";
import Highlight from "@/components/Highlight";
import type { FaqItem } from "@/types/event";

type FaqProps = {
  items: FaqItem[];
  email: string;
};

export default function Faq({ items, email }: FaqProps) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 px-5 py-20">
      <div className="mx-auto max-w-4xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          Got <span className="text-ignite">Questions?</span>
        </h2>
        <p className="mt-4 text-center text-sm font-bold uppercase tracking-wide text-neutral-400">Frequently asked questions</p>

        <ul className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.question} className="border-b border-white/10 last:border-b-0">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={`group flex w-full items-center gap-4 px-5 py-5 text-left transition-colors duration-200 hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ignite sm:px-8 sm:py-6 ${isOpen ? "bg-white/[0.03]" : ""}`}
                  >
                    <span aria-hidden="true" className="w-7 shrink-0 text-xs font-black text-ignite">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 text-base font-black uppercase sm:text-lg ${isOpen ? "text-ignite" : "text-white group-hover:text-ignite"} transition-colors`}>
                      {item.question}
                    </span>
                    {/* Plus that turns into a cross when open. */}
                    <span
                      aria-hidden="true"
                      className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${isOpen ? "rotate-45 border-ignite bg-ignite/15 text-ignite" : "border-white/15 text-neutral-400"}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </button>
                </h3>
                {/* The 0fr → 1fr grid trick animates the height smoothly. */}
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="pr-5 pb-6 pl-16 text-sm leading-relaxed text-neutral-300 sm:pr-20 sm:pl-[4.75rem] sm:text-base">
                      <Highlight text={item.answer} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 text-center text-sm text-neutral-400">
          Another question?{" "}
          <a href={`mailto:${email}`} className="font-bold text-ignite underline-offset-4 hover:underline">
            Email us
          </a>
        </p>
      </div>
    </section>
  );
}
