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
 * - Transparent bar on top of the black + gold → red glow background (set in app/globals.css).
 * - Logo left, links in the middle, orange "Register Now" on the right.
 * - On phones: a menu button opens a full-screen menu (big numbered links + Register Now button).
 *   It locks the page scroll and closes with Escape, a link tap, or when the screen gets wider.
 */
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import RegisterCta from "@/components/RegisterCta";
import type { NavLink } from "@/types/event";

type NavbarProps = {
  clubName: string;
  links: NavLink[];
};

const REGISTER_HREF = "/register";

export default function Navbar({ clubName, links }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hideLogoOnPhone = pathname === "/" && !open;

  const close = () => setOpen(false);

  // While the phone menu is open: no page scroll behind it, Escape closes it,
  // and it closes itself if the window becomes desktop-wide (the menu is phone-only).
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const desktop = window.matchMedia("(min-width: 768px)");
    const onWide = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="relative z-50">
      <nav
        aria-label="Main"
        className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-10 md:py-10 lg:px-[62px]"
      >
        {/* Phones, home page: no small logo here, the hero already shows the big one (it comes back when the menu is open). */}
        <Link href="/" onClick={close} className={`shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite ${hideLogoOnPhone ? "hidden md:block" : ""}`}>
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

        <RegisterCta
          href={REGISTER_HREF}
          label="Register Now"
          className="register-link hidden md:inline-block lg:mr-[15px]"
        />

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 ml-auto p-2 text-white md:hidden"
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
        <div
          id="mobile-menu"
          className="fixed inset-0 flex flex-col bg-[#0b0b0b] bg-[radial-gradient(120%_60%_at_50%_110%,rgba(232,96,28,0.22),transparent_60%)] px-5 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] motion-safe:animate-[reveal_220ms_ease-out] sm:px-10 md:hidden"
        >
          <ul className="border-t border-white/10">
            {links.map((link, i) => (
              <li key={link.href} className="border-b border-white/10">
                <Link
                  href={link.href}
                  onClick={close}
                  className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ignite"
                >
                  <span aria-hidden="true" className="w-6 text-xs font-black text-ignite">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="display flex-1 text-[2.5rem] text-white transition-colors group-hover:text-ignite group-active:text-ignite">
                    {link.label}
                  </span>
                  {/* Lucide "arrow-up-right" */}
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-600 transition-colors group-hover:text-ignite">
                    <path d="M7 7h10v10" />
                    <path d="M7 17 17 7" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto">
            <RegisterCta
              href={REGISTER_HREF}
              label="Register Now"
              onClick={close}
              className="btn btn-primary w-full"
            />
            <p className="mt-4 text-center text-xs font-bold uppercase tracking-wide text-neutral-500">{clubName}</p>
          </div>
        </div>
      )}
    </header>
  );
}
