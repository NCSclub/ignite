/*
 * COMPONENT: Footer
 * OWNER: Rayan (live version by Fadi; Rayan's own version is on the "rayan" branch)
 * PURPOSE: The bar at the bottom of EVERY page (placed in app/layout.tsx): logo + tagline, event date and
 *          venue, the menu links, contact email, social links (only the ones filled in lib/event.ts),
 *          and the copyright line.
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
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-16 pb-10 sm:px-10 md:grid-cols-[1.3fr_0.8fr_1.3fr] lg:px-[62px]">
        <div>
          <Link href="/" className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite">
            <Image src="/ignite-logo.svg" alt={`Ignite – ${clubName}`} width={148} height={73} className="h-14 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm font-bold uppercase leading-relaxed text-white">{tagline}</p>
          <p className="mt-4 text-sm text-neutral-400">
            <span className="text-ignite">{dateText}</span>
            <br />
            {location}
          </p>
        </div>

        <nav aria-label="Footer">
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
            <ul className="mt-5 flex flex-wrap gap-3">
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
            className="mt-8 flex w-fit min-h-12 items-center justify-center rounded-full border border-ignite bg-ignite/10 px-8 text-sm font-bold uppercase tracking-wider text-ignite transition-colors duration-150 hover:bg-ignite hover:text-[#0b0b0b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite"
          >
            Register Now
          </a>
        </div>
      </div>

      {/* Huge faded wordmark, cut by the bottom edge. */}
      <p aria-hidden="true" className="display pointer-events-none -mb-[0.28em] select-none text-center text-[24vw] leading-none text-white/[0.04] lg:text-[17rem]">
        Ignite
      </p>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-6 text-xs font-bold uppercase tracking-wide text-neutral-500 sm:px-10 md:flex-row md:justify-between lg:px-[62px]">
          <p>© {year} {clubName}</p>
          <p>Made with fire by the NCS team</p>
        </div>
      </div>
    </footer>
  );
}
