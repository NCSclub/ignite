/*
 * COMPONENT: FloatingShape
 * OWNER: Fadi
 * PURPOSE: One of the 3D glass shapes from the Figma (public/shapes/*.webp), placed around a section.
 *          It floats slowly, drifts a little when you scroll (parallax) and leans toward the mouse.
 *          Purely decorative: hidden from screen readers, never catches clicks.
 *          People who turned on "reduce motion" see it standing still.
 *
 * PROPS
 * - src:       "/shapes/chrome-star.webp" ...
 * - className: where it sits and how big it is (Tailwind: "absolute -right-10 top-20 w-40")
 * - depth:     how much it moves on scroll/mouse. 0.1 = far away (slow), 0.4 = close (fast).
 * - grey:      true = black and white, dimmed (like the "background" shapes in the design)
 * - delay:     start the float at a different moment, so shapes don't move together (seconds)
 */
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type FloatingShapeProps = {
  src: string;
  className?: string;
  depth?: number;
  grey?: boolean;
  delay?: number;
  rotate?: number;
  width?: number;
  height?: number;
};

export default function FloatingShape({
  src,
  className = "",
  depth = 0.2,
  grey = false,
  delay = 0,
  rotate = 0,
  width = 380,
  height = 380,
}: FloatingShapeProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Phones and tablets: no mouse, and scroll-linked movement costs too much on slow phones.
    // They keep the gentle CSS float only.
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches) return;

    let frame = 0;
    let mouseX = 0;
    let mouseY = 0;
    let onScreen = false;

    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      // 0 when the shape is in the middle of the screen, + below, - above.
      const fromCenter = rect.top + rect.height / 2 - window.innerHeight / 2;
      const y = -fromCenter * depth * 0.35 + mouseY * depth * 30;
      const x = mouseX * depth * 40;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(rotate + mouseX * depth * 12).toFixed(2)}deg)`;
    };
    const schedule = () => {
      if (onScreen && !frame) frame = requestAnimationFrame(update);
    };
    const onMouse = (e: PointerEvent) => {
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
      schedule();
    };

    // Only do the work while the shape is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("pointermove", onMouse, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onMouse);
      cancelAnimationFrame(frame);
    };
  }, [depth, rotate]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <Image
        src={src}
        alt=""
        width={width}
        height={height}
        sizes="(min-width: 1024px) 260px, 140px"
        className={`float h-auto w-full ${grey ? "opacity-60 grayscale brightness-75" : ""}`}
        style={{ animationDelay: `${-delay}s` }}
      />
    </div>
  );
}
