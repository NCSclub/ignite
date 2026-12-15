/*
 * COMPONENT: RegistrationGate
 * PURPOSE: Shows the registration form until the deadline (EVENT.registrationDeadline in lib/event.ts),
 *          then a "Registrations are closed" message instead. If the page is open at the deadline,
 *          it switches by itself, without a refresh.
 *          The database also refuses sign-ups after the deadline (supabase/schema.sql), so this is
 *          what people see, not the lock itself.
 */
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

export default function RegistrationGate({ deadline, children }: { deadline: string; children: ReactNode }) {
  const closesAt = new Date(deadline).getTime();
  // The page is built ahead of time, so the real check runs in the visitor's browser right after it opens.
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const left = closesAt - Date.now();
    // Timers can't wait more than ~24 days: past that, the check on the next visit is enough.
    if (left > 2_000_000_000) return;
    const id = setTimeout(() => setClosed(true), Math.max(0, left));
    return () => clearTimeout(id);
  }, [closesAt]);

  if (!closed) return <>{children}</>;

  return (
    <section
      aria-labelledby="closed-title"
      className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#120e0a]/80 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)] sm:px-12 sm:py-14"
    >
      <h2 id="closed-title" className="display text-[clamp(2rem,9vw,3.25rem)] leading-none text-white">
        Registrations are <span className="text-[#f5a83c]">closed</span>
      </h2>
      <p className="mx-auto mt-5 max-w-md text-white/65 sm:text-lg">
        Thank you to everyone who signed up. See you at Ignite, and stay tuned for our next events!
      </p>
      <Link href="/" className="btn btn-primary mt-8 inline-flex">
        Back to the website
      </Link>
    </section>
  );
}
