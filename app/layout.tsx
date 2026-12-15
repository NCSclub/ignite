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
import IntroBurn from "@/components/IntroBurn";
import { INTRO_BOOT_SCRIPT } from "@/lib/intro";
import Footer from "@/components/Footer";
import Isotherms from "@/components/Isotherms";
import SectionLinkFix from "@/components/SectionLinkFix";
import { EVENT } from "@/lib/event";
import "./globals.css";

// Bold grotesque used by the navbar (and the rest of the site).
// "wdth" lets titles use the narrow (condensed) version of the font, like the design.
const archivo = Archivo({
  variable: "--font-archivo",
  axes: ["wdth"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Text for the browser tab and for link previews (WhatsApp, Discord, Google...).
export const metadata: Metadata = {
  title: EVENT.name,
  description: EVENT.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the intro script below adds data-intro to <html> before React starts.
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        {/* Decides before the first paint if the burning-paper intro plays (lib/intro.ts). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* Signature background: faint heat-map lines (isotherms), like a thermal camera looking at the event. */}
        <Isotherms />
        <SectionLinkFix />
        {/* First-visit intro: burning paper (only on the home page, once per visit). */}
        <IntroBurn />
        <Navbar clubName={EVENT.clubName} links={EVENT.navLinks} />
        <main className="flex-1">
          {children}
        </main>
        <Footer
          clubName={EVENT.clubName}
          location={EVENT.location}
          year={new Date(EVENT.startDate).getFullYear()}
          tagline={EVENT.tagline}
          dateText={EVENT.dateText}
          email={EVENT.contact.email}
          links={EVENT.navLinks}
          socials={[
            { label: "Instagram", href: EVENT.contact.instagram ?? "" },
            { label: "LinkedIn", href: EVENT.contact.linkedin ?? "" },
            { label: "Discord", href: EVENT.contact.discord ?? "" },
          ]}
        />
      </body>
    </html>
  );
}
