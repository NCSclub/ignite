/*
 * COMPONENT: FireBurst
 * OWNER: Fadi
 * PURPOSE: Sparks for the countdown's first-visit show (components/Countdown.tsx):
 *          mode "hot"   = a stream of sparks shooting up off the tiles while the numbers race,
 *          mode "burst" = an explosion of sparks when the numbers land on the real time.
 *          One <canvas> over the countdown, only mounted during the show (~3 s), then gone.
 */
"use client";

import { useEffect, useRef } from "react";

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; hot: boolean };

const PAD_X = 60;
const PAD_Y = 110;

function makeSprite(inner: string, mid: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  const g2 = c.getContext("2d")!;
  const g = g2.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, inner);
  g.addColorStop(0.3, mid);
  g.addColorStop(1, "rgba(232, 60, 28, 0)");
  g2.fillStyle = g;
  g2.fillRect(0, 0, 48, 48);
  return c;
}

export default function FireBurst({ mode }: { mode: "hot" | "burst" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const burstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    if (mode === "burst") burstRef.current?.();
  }, [mode]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const white = makeSprite("rgba(255, 250, 230, 1)", "rgba(255, 170, 70, 0.7)");
    const orange = makeSprite("rgba(255, 190, 110, 1)", "rgba(240, 100, 30, 0.6)");
    // The tiles sit in the middle of the canvas (the canvas sticks out PAD_X / PAD_Y around them).
    const box = { x: PAD_X, y: PAD_Y, w: width - PAD_X * 2, h: height - PAD_Y * 2 };
    const small = width < 500;
    const sparks: Spark[] = [];

    burstRef.current = () => {
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h * 0.35;
      const count = small ? 110 : 190;
      for (let i = 0; i < count; i++) {
        const x = box.x + Math.random() * box.w;
        const y = box.y + Math.random() * box.h * 0.7;
        const angle = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.2;
        const speed = (small ? 200 : 300) + Math.random() * (small ? 450 : 750);
        sparks.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 180,
          age: 0,
          life: 0.55 + Math.random() * 0.75,
          size: 8 + Math.random() * 16,
          hot: Math.random() < 0.45,
        });
      }
    };
    if (modeRef.current === "burst") burstRef.current();

    let last = performance.now();
    let frame = 0;
    let carry = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // While the numbers race: a steady stream of sparks shooting up off the tiles.
      if (modeRef.current === "hot") {
        carry += dt * (small ? 90 : 170);
        for (; carry >= 1; carry--) {
          sparks.push({
            x: box.x + Math.random() * box.w,
            y: box.y + box.h * (0.15 + Math.random() * 0.6),
            vx: (Math.random() - 0.5) * 80,
            vy: -(140 + Math.random() * 320),
            age: 0,
            life: 0.4 + Math.random() * 0.6,
            size: 6 + Math.random() * 12,
            hot: Math.random() < 0.3,
          });
        }
      }
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const drag = Math.pow(0.08, dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= drag;
        s.vy = s.vy * drag + 260 * dt; // slows down, then falls a little
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = 1 - s.age / s.life;
        // A streak behind each spark (its path over the last ~30 ms) + a glowing head.
        ctx.globalAlpha = k;
        ctx.strokeStyle = s.hot ? "rgba(255, 235, 190, 0.95)" : "rgba(255, 140, 50, 0.9)";
        ctx.lineWidth = s.size * 0.18;
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        const size = s.size * (0.6 + 0.6 * k);
        ctx.drawImage(s.hot ? white : orange, s.x - size / 2, s.y - size / 2, size, size);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      burstRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute z-10"
      style={{ left: -PAD_X, right: -PAD_X, top: -PAD_Y, bottom: -PAD_Y, width: `calc(100% + ${PAD_X * 2}px)`, height: `calc(100% + ${PAD_Y * 2}px)` }}
    />
  );
}
