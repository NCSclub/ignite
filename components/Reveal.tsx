/*
 * COMPONENT: Reveal
 * PURPOSE: Soft "slide up + fade in" the first time a block scrolls into view.
 *          Wrap any block: <Reveal><About ... /></Reveal>, or <Reveal delay={150}> to start it a bit later.
 *          The CSS lives in app/globals.css (.reveal). People who turned on "reduce motion"
 *          on their phone/computer see everything straight away, with no animation.
 */
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Wait this many milliseconds before animating (to make items appear one after another). */
  delay?: number;
  className?: string;
};

export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // animate once, not every time you scroll past
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
