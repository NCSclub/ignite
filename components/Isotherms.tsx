/*
 * COMPONENT: Isotherms
 * PURPOSE: The signature background: faint heat-map lines (public/isotherms.svg), like a thermal
 *          camera filming the event. They drift slowly on their own, and every bit of scrolling turns
 *          the map and sways it (it follows the pixels scrolled, so even a small scroll shows), so the
 *          "heat" swirls around you. Still for people who turned on "reduce motion".
 *
 * PERFORMANCE: the swirl is handed to the browser as a scroll-linked animation (ScrollTimeline), so it
 *          runs on the graphics card, off the main thread: it stays smooth even while the page is busy.
 *          The keyframes are computed once (and again when the page height changes). Browsers without
 *          ScrollTimeline (Firefox) fall back to updating the transform on scroll.
 */
"use client";

import { useEffect, useRef } from "react";

// Not in TypeScript's built-in types yet (Chrome, Edge, Safari 26+ have it; Firefox doesn't).
declare class ScrollTimeline extends AnimationTimeline {
  constructor(options: { source?: Element; axis?: "block" | "inline" | "x" | "y" });
}

/** Where the map is when the page is scrolled by y pixels. */
function swirl(y: number) {
  const turn = y * 0.035; // degrees: 1000px of scroll = 35°
  const swayX = Math.sin(y / 520) * 60; // px
  const swayY = Math.cos(y / 700) * 50 - Math.min(y, 1500) * 0.04;
  const zoom = 1.08 + Math.sin(y / 900) * 0.05; // never below 1.03, so no edge shows on square-ish screens
  return `translate3d(${swayX.toFixed(1)}px, ${swayY.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${zoom.toFixed(3)})`;
}

export default function Isotherms({ className = "isotherms" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;

    // Fallback: no scroll-linked animations in this browser.
    if (typeof ScrollTimeline === "undefined") {
      const update = () => {
        el.style.transform = swirl(scrollY);
      };
      update();
      addEventListener("scroll", update, { passive: true });
      return () => removeEventListener("scroll", update);
    }

    let animation: Animation | null = null;
    let lastMax = -1;
    const build = () => {
      const max = Math.max(1, root.scrollHeight - innerHeight);
      if (max === lastMax) return;
      lastMax = max;
      // One keyframe every ~150px of scroll is enough for the sways to stay round.
      const steps = Math.max(2, Math.ceil(max / 150));
      const keyframes = Array.from({ length: steps + 1 }, (_, i) => ({
        offset: i / steps,
        transform: swirl((i / steps) * max),
      }));
      animation?.cancel();
      animation = el.animate(keyframes, {
        timeline: new ScrollTimeline({ source: root, axis: "block" }),
        fill: "both",
        easing: "linear",
      });
    };
    build();
    // The page height changes when sections load or the window is resized.
    const observer = new ResizeObserver(build);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, []);

  return (
    <div aria-hidden="true" className={className}>
      <div ref={ref} className="isotherms-map" />
    </div>
  );
}
