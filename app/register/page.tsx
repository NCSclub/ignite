/*
 * PAGE: Registration page (app/register/page.tsx), URL: "/register"
 * OWNER: Wassim (owns the whole registration page: this file + components/RegistrationForm.tsx)
 * BRANCH: wassim   (your own branch: all your files go here)
 * PURPOSE: The page that holds the registration form.
 *          In Next.js the FOLDER name is the URL: app/register/page.tsx → /register.
 *
 * PROPS
 * - None that we use. PageProps<"/register"> is the type Next.js gives pages (no import needed).
 *
 * WHAT IT SHOULD DISPLAY
 * - A short heading + one line of info (date, place, "it's free").
 * - The <RegistrationForm />, centred, not wider than ~600px.
 *
 * CONCEPTS YOU'LL PRACTISE: file-based routing, page metadata, centring a block (mx-auto max-w-xl).
 *
 * DONE WHEN
 * - Opening /register shows the form, and the browser tab says "Register | Ignite 2027".
 *
 * HINTS
 * - The form itself is owned by components/RegistrationForm.tsx: don't build inputs here.
 */
import type { Metadata } from "next";
import RegistrationForm from "@/components/RegistrationForm";
import { EVENT } from "@/lib/event";

export type RegisterPageProps = PageProps<"/register">;

// Browser tab title for this page only.
export const metadata: Metadata = {
  title: `Register | ${EVENT.name}`,
};

export default function RegisterPage() {
  return (
    <div className="glow-page relative px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      {/* The home hero's gold → red glow, pinned to the screen so it stays behind the form
          all the way down (and the dusty texture is switched off on this page, see app/globals.css). */}
      <div aria-hidden="true" className="glow-bg pointer-events-none fixed inset-0 -z-10 select-none" />
      <div className="relative mx-auto max-w-4xl">
        <h1 className="display text-center text-[clamp(2.25rem,12.5vw,3rem)] text-white sm:text-7xl">
          <span className="text-[#f5a83c]">Ignite</span> Registrations
        </h1>
        <p className="mt-4 mb-8 flex flex-col items-center gap-1 text-center text-sm text-white/60 sm:mb-12 sm:flex-row sm:justify-center sm:gap-2 sm:text-base">
          <span>{EVENT.dateText}</span>
          <span aria-hidden="true" className="hidden text-[#f5a83c] sm:inline">·</span>
          <span>
            {EVENT.location} <span aria-hidden="true" className="text-[#f5a83c]">·</span> Free entry
          </span>
        </p>
        <RegistrationForm eventName={EVENT.name} />
      </div>
    </div>
  );
}
