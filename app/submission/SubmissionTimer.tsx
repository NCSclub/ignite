"use client";

import { useEffect, useState } from "react";

const target = "2026-12-19T08:00:00+01:00";
const finalDeadline = "2026-12-19T08:30:00+01:00";
const targetMs = Date.parse(finalDeadline);
const extraSeconds = (targetMs - Date.parse(target)) / 1000;

export function useSubmissionCountdown() {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    let offset: number | undefined;
    const controller = new AbortController();
    function tick() {
      if (offset === undefined) return;
      const remaining = targetMs - (performance.now() + offset);
      setSeconds(Math.max(0, Math.ceil(remaining / 1000)));
    }
    async function sync() {
      if (document.hidden) return;
      try {
        const response = await fetch("/submission/time", {
          cache: "no-store", signal: controller.signal,
        });
        if (!response.ok) return;
        const { now } = await response.json();
        if (!Number.isFinite(now) || controller.signal.aborted) return;
        // Measure elapsed time independently of the participant's clock.
        offset = now - performance.now();
        tick();
      } catch {
        // Keep the last good reading while offline.
      }
    }
    void sync();
    const timer = setInterval(tick, 1000);
    const refresh = setInterval(sync, 60000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      controller.abort();
      clearInterval(timer);
      clearInterval(refresh);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return seconds;
}

export default function SubmissionTimer({ seconds: remaining }: { seconds: number | null }) {
  const extra = remaining !== null && remaining <= extraSeconds;
  const seconds = remaining === null || extra ? remaining : remaining - extraSeconds;
  const parts = seconds === null ? [] : [
    Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60,
  ];

  return (
    <aside className="mt-7 w-fit max-w-full rounded-2xl border border-white/15 bg-black/40 px-5 py-4">
      <p role="status" className="flex items-center gap-2 font-mono text-xs tracking-widest text-orange-400 uppercase">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" />
        </svg>
        {seconds === 0 ? "Submissions closed" : extra ? "Extra time left" : "Submissions close in"}
      </p>
      {seconds !== 0 && (
        <div role="timer" className="my-2 flex items-baseline gap-3 font-mono text-3xl font-bold tabular-nums">
          {["h", "m", "s"].map((unit, i) => (
            <span key={unit}>
              {parts[i]?.toString().padStart(2, "0") ?? "--"}
              <span className="ml-1 text-sm font-normal text-neutral-400">{unit}</span>
            </span>
          ))}
        </div>
      )}
      <time dateTime={extra ? finalDeadline : target} className="mt-1 block text-sm text-neutral-300">
        19 Dec · {extra ? "8:30" : "8:00"} AM · Algeria time
      </time>
    </aside>
  );
}
