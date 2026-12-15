/*
 * COMPONENT: RegisterCta
 * PURPOSE: The "Register Now" button/link used around the site (hero, navbar).
 *          Before EVENT.registrationDeadline (lib/event.ts) it links to /register;
 *          after it, it stops being a link and shows "Registrations Closed" instead,
 *          so no button on the site invites sign-ups any more. Checks in the browser
 *          (like RegistrationGate) and switches by itself if the deadline passes
 *          while the page is open.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EVENT } from "@/lib/event";

type RegisterCtaProps = {
  href: string;
  label: string;
  className?: string;
  onClick?: () => void;
};

export default function RegisterCta({ href, label, className, onClick }: RegisterCtaProps) {
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const left = new Date(EVENT.registrationDeadline).getTime() - Date.now();
    // Timers can't wait more than ~24 days: past that, the check on the next visit is enough.
    if (left > 2_000_000_000) return;
    const id = setTimeout(() => setClosed(true), Math.max(0, left));
    return () => clearTimeout(id);
  }, []);

  if (closed) {
    return (
      <span className={`${className ?? ""} cursor-not-allowed opacity-50`} aria-disabled="true">
        Registrations Closed
      </span>
    );
  }

  return (
    <Link href={href} className={className} onClick={onClick}>
      {label}
    </Link>
  );
}
