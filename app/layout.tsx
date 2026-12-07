/*
 * LAYOUT: app/layout.tsx (the "shared layout")
 * OWNER: Manar
 * BRANCH: manar   (your own branch: all your files go here)
 * PURPOSE: The frame around EVERY page: <html>, <body>, the Navbar on top and the Footer at the bottom.
 *          Next.js puts the current page (app/page.tsx or app/register/page.tsx) where {children} is.
 *          So Navbar and Footer are written ONCE here, and appear on both pages automatically.
 *
 * PROPS
 * - children: the current page, given by Next.js (you never pass it yourself).
 *   LayoutProps<"/"> is a type Next.js creates for you; no import needed.
 *
 * CONCEPTS YOU'LL PRACTISE: Next.js layouts, the children prop, metadata (the browser tab title),
 *                           next/font, flexbox to keep the footer at the bottom.
 *
 * DONE WHEN
 * - Both pages show the same Navbar and Footer.
 * - The browser tab shows the event name.
 *
 * HINTS
 * - Only change this file if the change is for EVERY page. Page-specific things go in the page.
 * - "flex min-h-full flex-col" on <body> + "flex-1" on <main> pushes the footer to the bottom.
 */
import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer"; // hidden for now
import { EVENT } from "@/lib/event";
import "./globals.css";

// Bold grotesque used by the navbar (and the rest of the site).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Navbar menu. The sections (#schedule, #about, #sponsoring) are built by teammates on their branches.
const NAV_LINKS = [
  { label: "Schedule", href: "/#schedule" },
  { label: "About", href: "/#about" },
  { label: "Sponsoring", href: "/#sponsoring" },
];

// Text for the browser tab and for link previews (WhatsApp, Discord, Google...).
export const metadata: Metadata = {
  title: EVENT.name,
  description: EVENT.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Navbar clubName={EVENT.clubName} links={NAV_LINKS} />
        {/* "hidden" = page content not shown while the navbar is being built (teammates build the pages on their branches).
            REMOVE "hidden" BEFORE MERGING into main. */}
        <main className="flex-1" hidden>
          {children}
        </main>
        {/* Footer hidden for now. Put it back with:
        <Footer clubName={EVENT.clubName} location={EVENT.location} year={new Date(EVENT.startDate).getFullYear()} /> */}
      </body>
    </html>
  );
}
