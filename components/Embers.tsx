/*
 * COMPONENT: Embers
 * OWNER: Fadi
 * PURPOSE: Small orange sparks rising slowly behind the hero, like embers from a fire ("Ignite").
 *          Drawn on a <canvas> (cheap for the computer). It stops when the hero is off screen
 *          or the tab is hidden, and is not drawn at all for people who turned on "reduce motion".
 */
"use client";

import { useEffect, useRef } from "react";

type Ember = { x: number; y: number; r: number; speed: number; drift: number; phase: number; life: number };

export default function Embers({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // One glowing dot drawn once, then stamped for every ember (much cheaper than a gradient per ember).
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    if (!sctx) return;
    const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255, 170, 90, 1)");
    g.addColorStop(0.35, "rgba(232, 96, 28, 0.55)");
    g.addColorStop(1, "rgba(232, 60, 28, 0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    let width = 0;
    let height = 0;
    let embers: Ember[] = [];
    let frame = 0;
    let running = false;
    let last = 0;

    const spawn = (anywhere: boolean): Ember => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 10,
      r: 0.6 + Math.random() * 1.8,
      speed: 12 + Math.random() * 38,
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      life: 0.4 + Math.random() * 0.6,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, width / (width < 768 ? 28 : 18))); // fewer on phones
      embers = Array.from({ length: count }, () => spawn(true));
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1;
      for (const e of embers) {
        e.y -= e.speed * dt;
        e.phase += dt * 1.3;
        const x = e.x + Math.sin(e.phase) * e.drift;
        if (e.y < -10) Object.assign(e, spawn(false));
        // Fade in near the bottom, fade out near the top.
        const fade = Math.min(1, (height - e.y) / 120) * Math.min(1, e.y / (height * 0.5));
        const alpha = Math.max(0, fade * e.life);
        const size = e.r * 10;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, x - size / 2, e.y - size / 2, size, size);
      }
      if (running) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(canvas);
    const onTab = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onTab);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onTab);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
