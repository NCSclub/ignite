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
    <div className="mx-auto max-w-xl">
      <p className="m-4 text-sm text-gray-500">[Register page] {EVENT.dateText} · {EVENT.location}</p>
      <RegistrationForm eventName={EVENT.name} />
    </div>
  );
}
