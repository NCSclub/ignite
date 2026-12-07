/*
 * COMPONENT: Navbar
 * OWNER: Manar
 * BRANCH: manar   (your own branch: all your files go here)
 * PURPOSE: The bar at the top of EVERY page (it is placed in app/layout.tsx).
 *
 * PROPS
 * - clubName: the club / event name (used as the logo's alt text, for screen readers).
 * - links:    the menu links shown in the middle (set in app/layout.tsx).
 *
 * LOOK
 * - Transparent bar on top of the dark textured background (set in app/globals.css).
 * - Logo left, links in the middle, orange "Register Now" on the right.
 * - On phones: a menu button opens a full-width panel under the bar.
 */
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { NavLink } from "@/types/event";

type NavbarProps = {
  clubName: string;
  links: NavLink[];
};

const REGISTER_HREF = "/register";

export default function Navbar({ clubName, links }: NavbarProps) {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="relative z-50">
      <nav
        aria-label="Main"
        className="relative mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-10 md:py-10 lg:px-[62px]"
      >
        <Link href="/" onClick={close} className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite">
          <Image
            src="/ignite-logo.svg"
            alt={`Ignite – ${clubName}`}
            width={148}
            height={73}
            loading="eager"
            className="h-12 w-auto md:h-[60px] lg:h-[73px]"
          />
        </Link>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex lg:gap-14">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="nav-link">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link href={REGISTER_HREF} className="register-link hidden md:inline-block lg:mr-[15px]">
          Register Now
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 p-2 text-white md:hidden"
        >
          {/* Lucide "menu" / "x" icons, inlined so we don't add a dependency. */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {open ? (
              <>
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </>
            ) : (
              <>
                <path d="M4 12h16" />
                <path d="M4 6h16" />
                <path d="M4 18h16" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-t border-white/10 bg-[#0b0b0b]/95 backdrop-blur md:hidden">
          <ul className="flex flex-col px-5 py-4 sm:px-10">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="nav-link block py-3 text-lg">
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-white/10 pt-4">
              <Link href={REGISTER_HREF} onClick={close} className="register-link text-lg">
                Register Now
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
