/*
 * COMPONENT: RegistrationForm
 * OWNER: Wassim
 * BRANCH: feature/register-page   (same branch as app/register/page.tsx)
 * PURPOSE: The form attendees fill in. On submit it calls registerUser() from lib/registration.ts.
 *
 * PROPS
 * - eventName: shown in the form title ("Register for Ignite 2027").
 *
 * WHAT IT SHOULD DISPLAY
 * - Inputs: Full name, Email, Student ID, Major, Year of study (a <select>: 1st..5th, Master, PhD).
 * - A "Register" button that shows "Sending..." and is disabled while waiting.
 * - A green success message after it worked, or a red error message if it failed.
 *
 * CONCEPTS YOU'LL PRACTISE: "use client", controlled inputs (useState + onChange), onSubmit with
 *                           event.preventDefault(), async/await, HTML validation (required, type="email"),
 *                           <label htmlFor> for accessibility, showing loading / success / error states.
 *
 * DONE WHEN
 * - Empty or wrong fields are blocked by the browser before sending.
 * - A real submit creates a row in Supabase and shows the success message.
 * - An error (e.g. same email twice) shows the red message and keeps what the user typed.
 *
 * HINTS
 * - Keep all fields in ONE state object of type RegistrationData (types/registration.ts).
 * - One handler for every input: setForm({ ...form, [e.target.name]: e.target.value })
 * - const result = await registerUser(form); then check result.success.
 * - registerUser() is built by Moufdi (lib/registration.ts). Build the whole form first; it already
 *   returns a fake error, so you can test your red error message before Moufdi is done.
 * - Need a change in registerUser? Ask Moufdi, don't edit his file.
 */
"use client"; // Forms need state and click handlers, which only work in the browser.

type RegistrationFormProps = {
  eventName: string;
};

export default function RegistrationForm({ eventName }: RegistrationFormProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real form.
  return (
    <section className="m-4 border-2 border-dashed border-pink-400 bg-pink-50 p-8 text-pink-900">
      <p className="text-sm font-bold">[RegistrationForm]</p>
      <p>Register for {eventName}</p>
      <ul className="mt-2 list-inside list-disc text-sm">
        <li>Full name</li>
        <li>Email</li>
        <li>Student ID</li>
        <li>Major</li>
        <li>Year of study</li>
      </ul>
      <button type="button" disabled className="mt-4 rounded bg-pink-300 px-4 py-2 text-white">
        Register (not built yet)
      </button>
    </section>
  );
}
