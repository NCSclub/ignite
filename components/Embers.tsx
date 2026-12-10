/*
 * COMPONENT: Embers
 * OWNER: Fadi
 * PURPOSE: Little cartoon flames (like the one on the IGNITE logo) rising slowly behind the hero,
 *          with a few tiny sparks between them. Each flame sways, flickers, leans as it drifts and
 *          shrinks as it burns out near the top.
 *          Drawn on a <canvas> (cheap for the computer). It stops when the hero is off screen
 *          or the tab is hidden, and is not drawn at all for people who turned on "reduce motion".
 */
"use client";

import { useEffect, useRef } from "react";

type Particle = {
  kind: "flame" | "spark";
  x: number;
  y: number;
  size: number; // flame height (or spark diameter) in px
  speed: number; // px per second, upwards
  drift: number; // how far it sways left/right, px
  phase: number; // where it is in its sway
  flicker: number; // where it is in its flicker
  life: number; // max opacity
};

/** A teardrop flame: round bottom, pointed tip leaning a little to the right (cartoon style). */
function flamePath(ctx: CanvasRenderingContext2D, cx: number, bottom: number, w: number, h: number) {
  const top = bottom - h;
  const tipX = cx + w * 0.12;
  ctx.beginPath();
  ctx.moveTo(tipX, top);
  ctx.bezierCurveTo(cx + w * 0.22, top + h * 0.3, cx + w * 0.52, top + h * 0.42, cx + w * 0.5, top + h * 0.7);
  ctx.bezierCurveTo(cx + w * 0.48, top + h * 0.92, cx + w * 0.24, bottom, cx, bottom);
  ctx.bezierCurveTo(cx - w * 0.24, bottom, cx - w * 0.48, top + h * 0.92, cx - w * 0.5, top + h * 0.7);
  ctx.bezierCurveTo(cx - w * 0.5, top + h * 0.45, cx - w * 0.1, top + h * 0.38, tipX, top);
  ctx.closePath();
}

/** Draws one flame big and sharp, once. Every particle is then a scaled copy (cheap to draw). */
function makeFlameSprite() {
  const W = 96;
  const H = 128;
  const sprite = document.createElement("canvas");
  sprite.width = W;
  sprite.height = H;
  const c = sprite.getContext("2d");
  if (!c) return null;
  const cx = W / 2;
  const bottom = H - 22;
  const fh = 84; // flame height inside the sprite
  const fw = 46;

  // Outer flame: red-orange, with a soft glow around it.
  c.shadowColor = "rgba(255, 90, 30, 0.85)";
  c.shadowBlur = 18;
  c.fillStyle = "#e8401c";
  flamePath(c, cx, bottom, fw, fh);
  c.fill();
  c.shadowBlur = 0;

  // Middle: orange.
  c.fillStyle = "#ff8a1f";
  flamePath(c, cx, bottom - 2, fw * 0.68, fh * 0.68);
  c.fill();

  // Core: warm yellow.
  c.fillStyle = "#ffd66b";
  flamePath(c, cx, bottom - 4, fw * 0.36, fh * 0.38);
  c.fill();

  // Where the flame's base sits in the sprite, as a fraction (to draw it from its base).
  return { sprite, baseX: cx / W, baseY: bottom / H, ratio: H / fh };
}

/** A tiny glowing spark dot. */
function makeSparkSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const c = sprite.getContext("2d");
  if (!c) return null;
  const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255, 220, 140, 1)");
  g.addColorStop(0.3, "rgba(255, 140, 50, 0.7)");
  g.addColorStop(1, "rgba(232, 60, 28, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
  return sprite;
}

/** density: 1 = the hero's amount of flames, 0.3 = about a third of them. */
export default function Embers({ className = "", density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const flame = makeFlameSprite();
    const spark = makeSparkSprite();
    if (!flame || !spark) return;

    let dpr = 1;
    let width = 0;
    let height = 0;
    let small = false;
    let particles: Particle[] = [];
    let frame = 0;
    let running = false;
    let last = 0;

    const spawn = (anywhere: boolean): Particle => {
      const isFlame = Math.random() < 0.65;
      return {
        kind: isFlame ? "flame" : "spark",
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 20,
        size: isFlame ? (small ? 6 : 7) + Math.random() * (small ? 6 : 9) : 2 + Math.random() * 3,
        speed: isFlame ? 7 + Math.random() * 14 : 10 + Math.random() * 18,
        drift: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        flicker: Math.random() * Math.PI * 2,
        life: 0.55 + Math.random() * 0.45,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      small = width < 768;
      // Phones: draw at 1.5x at most (looks the same on a small screen, much less work each frame).
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const count = Math.max(3, Math.round(Math.min(40, width / (small ? 30 : 34)) * density)); // fewer on phones
      particles = Array.from({ length: count }, () => spawn(true));
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.y -= p.speed * dt;
        p.phase += dt * 0.7;
        p.flicker += dt * (7 + p.size * 0.2);
        if (p.y < -30) Object.assign(p, spawn(false));

        const x = p.x + Math.sin(p.phase) * p.drift;
        // Fade in near the bottom, fade out (and burn smaller) towards the top.
        const rise = Math.min(1, p.y / (height * 0.55));
        const fade = Math.min(1, (height - p.y) / 120) * rise;
        const alpha = Math.max(0, fade * p.life);
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;

        if (p.kind === "spark") {
          const s = p.size * 3;
          ctx.setTransform(dpr, 0, 0, dpr, x * dpr, p.y * dpr);
          ctx.drawImage(spark, -s / 2, -s / 2, s, s);
          continue;
        }

        // Flame: flickers (stretches up and down a little), leans away from the way it drifts.
        const sideways = Math.cos(p.phase) * p.drift * 0.7;
        const lean = Math.max(-0.45, Math.min(0.45, -sideways / (p.speed * 2.2)));
        const stretch = 1 + Math.sin(p.flicker) * 0.12 + Math.sin(p.flicker * 2.3) * 0.05;
        const shrink = 0.45 + 0.55 * rise;
        const h = p.size * flame.ratio * shrink;
        const w = h * (flame.sprite.width / flame.sprite.height);
        const cos = Math.cos(lean) * dpr;
        const sin = Math.sin(lean) * dpr;
        ctx.setTransform(cos, sin, -sin * stretch, cos * stretch, x * dpr, p.y * dpr);
        ctx.drawImage(flame.sprite, -w * flame.baseX, -h * flame.baseY, w, h);
      }
      ctx.globalAlpha = 1;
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
  }, [density]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
