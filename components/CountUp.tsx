/*
 * COMPONENT: CountUp
 * PURPOSE: Counts from 0 up to a number the first time it scrolls into view ("+70" → +0 … +70).
 *          Any text around the number stays as it is ("+", "%", "k"...).
 *          Used by components/MeetIgnite.tsx. People who turned on "reduce motion" just see the number.
 *
 * HOW: the page is rendered with the real number (so it's right even without JavaScript).
 *      In the browser we then write the counting digits straight into the <span>, ~60 times
 *      a second, without re-rendering React each time.
 */
"use client";

import { useEffect, useRef } from "react";

type CountUpProps = {
  /** e.g. "+70", "10", "3 days". The first number in it is animated. */
  value: string;
  /** How long the count takes, in milliseconds. */
  duration?: number;
  className?: string;
};

export default function CountUp({ value, duration = 1400, className = "" }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^(\D*)(\d+)(.*)$/);

  useEffect(() => {
    const el = ref.current;
    const parts = value.match(/^(\D*)(\d+)(.*)$/);
    if (!el || !parts) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, before, digits, after] = parts;
    const target = Number(digits);
    const show = (n: number) => {
      el.textContent = `${before}${n}${after}`;
    };

    let frame = 0;
    show(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3); // fast at first, gently slows down at the end
          show(Math.round(eased * target));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      show(target);
    };
  }, [value, duration]);

  if (!match) return <span className={className}>{value}</span>;

  return (
    <span className={`tabular-nums ${className}`}>
      {/* Screen readers get the final value once, not every step of the count. */}
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
    </span>
  );
}
