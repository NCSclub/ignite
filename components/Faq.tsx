/*
 * COMPONENT: Faq
 * OWNER: Fadi
 * PURPOSE: "Frequently asked questions": one warm glass box per question (same family as the registration
 *          form and the schedule). Tap to open the answer (one open at a time). The open one gets a
 *          brighter border, the ember edge at its bottom, and its number (a tiny Anton flip card) turns gold.
 *          Questions come from lib/event.ts (EVENT.faq); words between *stars* are shown in bright white.
 *          Styles: ".faq-*" in app/globals.css.
 */
"use client";

import { useState } from "react";
import Highlight from "@/components/Highlight";
import { anton } from "@/lib/fonts";
import type { FaqItem } from "@/types/event";

type FaqProps = {
  items: FaqItem[];
  email: string;
};

export default function Faq({ items, email }: FaqProps) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="display text-center text-4xl text-white sm:text-5xl">
          Frequently asked <span className="text-[#f5a83c]">questions</span>
        </h2>

        <ul className="mt-10 space-y-3 sm:mt-12 sm:space-y-4">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.question} className="faq-item" data-open={isOpen ? "" : undefined}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="faq-button flex w-full items-center gap-4 px-4 py-4 text-left sm:gap-5 sm:px-6 sm:py-5"
                  >
                    <span aria-hidden="true" className={`${anton.className} faq-num`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[0.95rem] font-black uppercase leading-snug text-white sm:text-lg">
                      {item.question}
                    </span>
                    {/* Plus that turns into a minus when open. */}
                    <span aria-hidden="true" className="faq-toggle">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M5 12h14" />
                        <path className="faq-toggle-v" d="M12 5v14" />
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
                    <p className="pr-5 pb-6 pl-[4.25rem] text-sm leading-relaxed text-white/60 sm:pr-16 sm:pl-[5.25rem] sm:text-base [&_.text-ignite]:font-semibold [&_.text-ignite]:text-white">
                      <Highlight text={item.answer} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 text-center text-sm text-white/60 sm:text-base">
          Still have a question? We&apos;d love to help,{" "}
          <a href={`mailto:${email}`} className="font-bold text-[#f5a83c] underline decoration-[#f5a83c]/40 underline-offset-4 transition-colors hover:decoration-[#f5a83c]">
            contact us
          </a>
          .
        </p>
      </div>
    </section>
  );
}
