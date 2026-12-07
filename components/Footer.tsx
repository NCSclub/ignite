/*
 * COMPONENT: Footer
 * OWNER: Rayan
 * BRANCH: rayan   (your own branch: all your files go here)
 * PURPOSE: The bar at the bottom of EVERY page (it is placed in app/layout.tsx).
 *
 * PROPS
 * - clubName: shown in the copyright line.
 * - location: the event venue.
 * - year:     the current year for "© 2027".
 * - links:    optional extra links (social media, contact email...).
 *
 * WHAT IT SHOULD DISPLAY
 * - "© {year} {clubName}", the venue, and the links side by side (stacked on phones).
 *
 * CONCEPTS YOU'LL PRACTISE: props, optional props with a default value (links = []),
 *                           external links (target="_blank" rel="noopener noreferrer"), Tailwind colours.
 *
 * DONE WHEN
 * - It sits at the bottom of the screen even on a short page (layout already uses flex for this).
 * - External links open in a new tab.
 *
 * HINTS
 * - For links to OTHER websites use a normal <a href="https://..."> (not <Link>).
 * - "flex flex-col md:flex-row" stacks on phones and goes side by side on big screens.
 */
import type { NavLink } from "@/types/event";

type FooterProps = {
  clubName: string;
  location: string;
  year: number;
  links?: NavLink[];
};

export default function Footer({ clubName, location, year, links = [] }: FooterProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real footer.
  return (
    <footer className="mt-auto border-t-2 border-dashed border-gray-400 bg-gray-100 p-4 text-sm text-gray-800">
      <p className="font-bold">[Footer]</p>
      <p>
        © {year} {clubName} · {location}
      </p>
      <p>{links.length} extra link(s)</p>
    </footer>
  );
}
