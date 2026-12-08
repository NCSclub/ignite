/*
 * COMPONENT: Spotlight
 * OWNER: Fadi
 * PURPOSE: Makes a soft orange light follow the mouse over every element with the class "spotlight"
 *          (the Meet Ignite cards, the schedule panel). Put <Spotlight /> once on the page.
 *          It only writes two CSS variables (--mx, --my); the light itself is in app/globals.css.
 */
"use client";

import { useEffect } from "react";

export default function Spotlight() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>(".spotlight");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      target.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
