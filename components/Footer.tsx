/*
 * COMPONENT: Footer
 * OWNER: Rayan (live version by Fadi; Rayan's own version is on the "rayan" branch)
 * PURPOSE: The bar at the bottom of EVERY page (placed in app/layout.tsx): logo + tagline, event date and
 *          venue, the menu links, contact email, social links (only the ones filled in lib/event.ts),
 *          and the copyright line.
 *          Phones keep it short: logo, tagline, date + venue, contact email and the copyright line only
 *          (the page links, socials, Register button and the big faded wordmark show from tablet size up).
 */
import Image from "next/image";
import Link from "next/link";
import type { NavLink } from "@/types/event";

type FooterProps = {
  clubName: string;
  location: string;
  year: number;
  tagline: string;
  dateText: string;
  email: string;
  links?: NavLink[];
  /** Social links; empty ones are hidden. */
  socials?: { label: string; href: string }[];
};

const heading = "mb-4 text-xs font-black uppercase tracking-[0.2em] text-ignite";
const link =
  "rounded-sm text-sm font-bold uppercase text-neutral-300 transition-colors hover:text-ignite focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite";

export default function Footer({ clubName, location, year, tagline, dateText, email, links = [], socials = [] }: FooterProps) {
  const shownSocials = socials.filter((s) => s.href);
  const pages = [...links, { label: "Register", href: "/register" }, { label: "Submit project", href: "/submit" }];

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10 bg-[radial-gradient(90%_120%_at_50%_120%,rgba(232,96,28,0.16),transparent_65%)]">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 pt-12 pb-8 text-center sm:px-10 md:gap-12 md:pt-16 md:pb-10 md:text-left md:grid-cols-[1.3fr_0.8fr_1.3fr] lg:px-[62px]">
        <div>
          <Link href="/" className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite">
            <Image src="/ignite-logo.svg" alt={`Ignite – ${clubName}`} width={148} height={73} className="h-14 w-auto" />
          </Link>
          <p className="mx-auto mt-5 max-w-xs text-sm font-bold uppercase leading-relaxed text-white md:mx-0">{tagline}</p>
          <p className="mt-4 text-sm text-neutral-400">
            <span className="text-ignite">{dateText}</span>
            <br />
            {location}
          </p>
        </div>

        <nav aria-label="Footer" className="hidden md:block">
          <p className={heading}>Explore</p>
          <ul className="space-y-3">
            {pages.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className={heading}>Contact</p>
          <a href={`mailto:${email}`} className="block rounded-sm text-sm font-bold break-all text-neutral-300 transition-colors hover:text-ignite focus-visible:outline-2 focus-visible:outline-ignite">{email}</a>
          {shownSocials.length > 0 && (
            <ul className="mt-5 hidden flex-wrap gap-3 md:flex">
              {shownSocials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-ignite hover:text-ignite"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a
            href="/register"
            className="btn btn-primary mt-8 hidden w-fit md:inline-flex"
          >
            Register Now
          </a>
        </div>
      </div>

      {/* Huge faded wordmark, cut by the bottom edge. */}
      <p aria-hidden="true" className="display pointer-events-none -mb-[0.28em] hidden select-none text-center text-[24vw] leading-none text-white/[0.04] md:block lg:text-[17rem]">
        Ignite
      </p>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-2 px-5 py-6 text-center text-xs font-bold uppercase tracking-wide text-neutral-500 sm:px-10 md:flex-row md:justify-between md:text-left lg:px-[62px]">
          <p>© {year} {clubName}</p>
          <p>Made with fire by the NCS team</p>
        </div>
      </div>
    </footer>
  );
}
