/*
 * PAGE: Registration page (app/register/page.tsx), URL: "/register"
 * OWNER: Wassim (owns the whole registration page: this file + components/RegistrationForm.tsx)
 * BRANCH: feature/register-page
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
    <div className="mx-auto max-w-xl p-4">
      <h1 className="text-3xl font-bold">Register for {EVENT.name}</h1>
      <p className="mt-2 mb-6 text-gray-600">
        {EVENT.dateText} · {EVENT.location} · Free entry
      </p>
      <RegistrationForm eventName={EVENT.name} />
    </div>
  );
}
