/*
 * COMPONENT: Navbar
 * OWNER: Manar
 * BRANCH: manar   (your own branch: all your files go here)
 * PURPOSE: The bar at the top of EVERY page (it is placed in app/layout.tsx).
 *
 * PROPS
 * - clubName: the club / event name shown on the left (the "logo").
 * - links:    the menu links, from lib/event.ts.
 *
 * WHAT IT SHOULD DISPLAY
 * - Club name on the left (clicking it goes to "/").
 * - The links on the right, and a highlighted "Register" button.
 * - On phones: a ☰ button that opens/closes the menu.
 *
 * CONCEPTS YOU'LL PRACTISE: props, .map() over an array with a "key", <Link> from next/link,
 *                           Flexbox in Tailwind, responsive classes (md:), useState for the phone menu.
 *
 * DONE WHEN
 * - All links work and the bar looks good from 360px (phone) to 1440px (laptop) wide.
 * - The phone menu opens and closes.
 *
 * HINTS
 * - Use <Link href="/register"> (from "next/link"), not <a>, for pages inside the site.
 * - The phone menu needs useState, so add "use client"; at the very top of this file.
 * - Tailwind: "flex items-center justify-between", "hidden md:flex".
 */
import Link from "next/link";
import type { NavLink } from "@/types/event";

type NavbarProps = {
  clubName: string;
  links: NavLink[];
};

export default function Navbar({ clubName, links }: NavbarProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real navbar.
  return (
    <nav className="border-b-2 border-dashed border-blue-400 bg-blue-50 p-4 text-blue-900">
      <p className="font-bold">[Navbar] {clubName}</p>
      <div className="mt-2 flex gap-4 text-sm">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="underline">
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
