/*
 * COMPONENT: ThankYouDialog
 * PURPOSE: The window shown after someone registers. It sits above the whole page (the site behind it
 *          is hidden by a dark backdrop), with an X to close it and a "Back to the website" button.
 *          The message stays honest: places are limited, so it doesn't promise a spot.
 *          Escape or the X closes it (the form is already empty, ready for someone else).
 */
"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

export default function ThankYouDialog({
  firstName,
  eventName,
  onClose,
}: {
  firstName: string;
  eventName: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // The page behind doesn't scroll while the window is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  // Only in the browser (it opens after someone clicks Register, never while the page is being built).
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4" role="presentation" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="thanks-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg border border-white/12 bg-[#0e0a07] px-6 pt-10 pb-7 sm:px-10 sm:pt-12 sm:pb-9 motion-safe:animate-[reveal_300ms_ease-out]"
      >
        {/* The ember line along the top edge. */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-[#f5a83c] via-[#ff6a1f] to-[#e31b0e]" />

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid h-10 w-10 place-items-center text-white/50 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#f5a83c]"
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <h2 id="thanks-title" className="display text-5xl leading-[0.9] text-white sm:text-6xl">
          Thank you{firstName ? "," : "."}
          {firstName && (
            <>
              <br />
              <span className="text-[#f5a83c]">{firstName}.</span>
            </>
          )}
        </h2>
        <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
          Your registration for {eventName} is in. Places are limited, so not everyone will get a spot, but we&apos;ll be
          in touch either way. Thank you for wanting to be part of it.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-linear-to-b from-[#ff7a2a] to-[#e8401c] px-6 text-sm font-bold uppercase tracking-wide text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5a83c]"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          Back to the website
        </Link>
      </section>
    </div>,
    document.body,
  );
}
